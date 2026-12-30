"""Read-only GLB 2.0 inventory. Usage: python -X utf8 glb_report.py model.glb"""
import base64
import io
import itertools
import json
import math
import mmap
import struct
import sys
from pathlib import Path
from urllib.parse import unquote_to_bytes


def parse(data):
    magic, version, size = struct.unpack_from('<4sII', data)
    if magic != b'glTF' or version != 2 or size != len(data):
        raise ValueError('Expected a complete GLB 2.0 file')
    pos, doc, binary = 12, None, None
    while pos < size:
        length, kind = struct.unpack_from('<I4s', data, pos)
        pos += 8
        if length % 4 or pos + length > size or (doc is None and kind != b'JSON'):
            raise ValueError('Invalid chunk at byte %s' % (pos - 8))
        if kind == b'JSON':
            if doc is not None:
                raise ValueError('Duplicate JSON chunk')
            doc = json.loads(data[pos:pos+length])
        if kind == b'BIN\x00':
            if binary is not None:
                raise ValueError('Duplicate binary chunk')
            binary = (pos, length)
        pos += length
    if not doc or doc.get('asset', {}).get('version') != '2.0':
        raise ValueError('Invalid glTF metadata')
    return doc, binary


def matrix(n):
    if 'matrix' in n:
        m = n['matrix']
        return [m[i::4] for i in range(4)]
    x, y, z, w = n.get('rotation', (0, 0, 0, 1))
    s = n.get('scale', (1, 1, 1))
    t = n.get('translation', (0, 0, 0))
    r = [[1-2*(y*y+z*z), 2*(x*y-w*z), 2*(x*z+w*y)],
         [2*(x*y+w*z), 1-2*(x*x+z*z), 2*(y*z-w*x)],
         [2*(x*z-w*y), 2*(y*z+w*x), 1-2*(x*x+y*y)]]
    return [[a*b for a,b in zip(row,s)] + [v] for row,v in zip(r,t)] + [[0,0,0,1]]


def image_header(b):
    if b.startswith((b'\xabKTX 11\xbb', b'\xabKTX 20\xbb')):
        v2 = b[5:7] == b'20'
        return ('KTX2' if v2 else 'KTX'), struct.unpack_from('<II', b, 20 if v2 else 36)
    from PIL import Image
    with Image.open(io.BytesIO(b)) as im:
        return im.format, im.size


def inspect_glb(path, data):
    g, binary = parse(data)
    views, arrays = g.get('bufferViews', []), g.get('accessors', [])
    meshes, nodes = g.get('meshes', []), g.get('nodes', [])
    external, embedded, warnings = [], {}, []
    for key in ('buffers', 'images'):
        for i, item in enumerate(g.get(key, [])):
            uri = item.get('uri', '')
            if uri.startswith('data:'):
                head, body = uri.split(',', 1)
                embedded[key,i] = base64.b64decode(body) if ';base64' in head else unquote_to_bytes(body)
            elif uri:
                external.append({'item':key, 'index':i, 'uri':uri.split('?')[0]})
    if binary and g['buffers'][0]['byteLength'] > binary[1]:
        raise ValueError('Truncated binary buffer')
    for i, v in enumerate(views):
        start = v.get('byteOffset', 0)
        if start < 0 or v['byteLength'] < 1 or start+v['byteLength'] > g['buffers'][v['buffer']]['byteLength']:
            raise ValueError('Invalid buffer view %d' % i)

    def image_bytes(i, img):
        if 'uri' in img:
            return embedded.get(('images',i))
        v = views[img['bufferView']]
        a = v.get('byteOffset', 0)
        b = a + v['byteLength']
        if v['buffer'] == 0 and binary:
            return data[binary[0]+a:binary[0]+b]
        blob = embedded.get(('buffers',v['buffer']))
        return blob[a:b] if blob else None

    images = []
    for i,img in enumerate(g.get('images',[])):
        record = {'index':i, 'name':img.get('name'), 'mime':img.get('mimeType')}
        b = image_bytes(i,img)
        if b is not None:
            record['bytes'] = len(b)
            try:
                record['format'], record['size'] = image_header(b)
            except Exception as e:
                warnings.append('Image %d header: %s' % (i,e))
        images.append(record)

    def texture_source(t):
        for ext in t.get('extensions',{}).values():
            if 'source' in ext:
                return ext['source']
        return t.get('source')

    texture_ids = [texture_source(t) for t in g.get('textures',[])]
    mats = []
    for i, mat in enumerate(g.get('materials', [])):
        slots = {k:texture_ids[v['index']] for group in [mat, mat.get('pbrMetallicRoughness',{}),
                 *mat.get('extensions',{}).values()] for k,v in group.items()
                 if k.endswith('Texture') and isinstance(v,dict) and 'index' in v}
        mats.append({'index':i, 'name':mat.get('name'), 'image_indices':slots})

    draco = verts = tris = nprim = 0
    stats = []
    for mesh in meshes:
        parts = []
        for p in mesh['primitives']:
            nprim += 1
            draco += int('KHR_draco_mesh_compression' in p.get('extensions', {}))
            a = arrays[p['attributes']['POSITION']]
            nv = a['count']
            count = arrays[p['indices']]['count'] if 'indices' in p else nv
            mode = p.get('mode', 4)
            nt = count//3 if mode == 4 else max(count-2,0) if mode in (5,6) else 0
            if mode == 4 and count % 3:
                warnings.append('Incomplete triangle in primitive %d' % (nprim - 1))
            if mode < 4:
                warnings.append('Non-triangle primitive %d' % (nprim - 1))
            verts += nv
            tris += nt
            parts.append((a, nt))
        stats.append(parts)
    lo, hi = [math.inf]*3, [-math.inf]*3
    instances = scene_tris = 0
    active = set()

    def visit(i, parent):
        nonlocal instances, scene_tris
        if i in active:
            raise ValueError('Cycle in scene hierarchy')
        active.add(i)
        node = nodes[i]
        cols = list(zip(*matrix(node)))
        transform = [[sum(x*y for x,y in zip(row,col)) for col in cols] for row in parent]
        if 'mesh' in node:
            instances += 1
            for a, nt in stats[node['mesh']]:
                scene_tris += nt
                if 'min' not in a or 'max' not in a:
                    warnings.append('Missing position bounds')
                    continue
                for pt in itertools.product(*zip(a['min'], a['max'])):
                    for j, row in enumerate(transform[:3]):
                        val = row[3] + sum(x*y for x,y in zip(row,pt))
                        if not math.isfinite(val):
                            raise ValueError('Nonfinite bounds')
                        lo[j], hi[j] = min(lo[j],val), max(hi[j],val)
        for child in node.get('children', []):
            visit(child, transform)
        active.remove(i)

    if g.get('scenes'):
        roots = g['scenes'][g.get('scene', 0)].get('nodes', [])
    else:
        roots = set(range(len(nodes))) - {c for n in nodes for c in n.get('children',[])}
    for i in roots:
        visit(i,matrix({}))
    meshopt = sum(any(k.endswith('_meshopt_compression') for k in v.get('extensions',{})) for v in views)
    return {'file':path.name, 'bytes':len(data), 'asset':g['asset'],
            'extensions_used':g.get('extensionsUsed', []), 'extensions_required':g.get('extensionsRequired', []),
            'meshopt_views':meshopt, 'draco_primitives':draco,
            'meshes':len(meshes), 'primitives':nprim, 'primitive_vertices':verts, 'triangles':tris,
            'scene_mesh_nodes':instances, 'scene_triangles':scene_tris,
            'static_scene_accessor_bounds':None if math.isinf(lo[0]) else {'min':lo,'max':hi},
            'materials':mats, 'images':images, 'external':external, 'warnings':sorted(set(warnings))}


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit('Usage: python -X utf8 glb_report.py model.glb')
    try:
        path = Path(sys.argv[1])
        with path.open('rb') as stream, mmap.mmap(stream.fileno(), 0, access=mmap.ACCESS_READ) as binary_data:
            print(json.dumps(inspect_glb(path,binary_data), indent=2, ensure_ascii=False, allow_nan=False))
    except Exception as e:
        print(json.dumps({'error':str(e)}, ensure_ascii=False))
        raise SystemExit(1)
