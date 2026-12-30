// Blender world space (+Z up), emission values in linear sRGB.
function buildGarden(buffer) {
  const garden = new THREE.Group();
  garden.name = 'Garden • 樱花步道';
  const headerSize = new DataView(buffer).getUint32(0, true);
  const entries = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, headerSize)));
  let cursor = 4 + headerSize;
  function take(ArrayType, count) {
    const values = new ArrayType(buffer, cursor, count);
    cursor = (cursor + values.byteLength + 3) & ~3;
    return values;
  }
  const wash = new THREE.MeshBasicMaterial({
    name: 'Garden • 色彩', vertexColors: true, side: THREE.DoubleSide,
    toneMapped: false, fog: false
  });
  for (const entry of entries) {
    const {name, count, indices, width, offset, step} = entry;
    const pts = take(Uint16Array, count*3);
    const c = take(Uint8Array, count*3);
    const delta = take(width===1 ? Int8Array : width===2 ? Int16Array : Int32Array, indices);
    const xyz = new Float32Array(pts.length);
    for (let j=0; j<pts.length; ++j) xyz[j] = offset[j%3] + pts[j]*step[j%3];
    const faces = count<=65535 ? new Uint16Array(indices) : new Uint32Array(indices);
    let id = 0;
    for (let j=0; j<indices; ++j) {
      id += delta[j];
      if (id<0 || id>=count) throw Error('无效的庭院几何索引');
      faces[j] = id;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.BufferAttribute(xyz,3));
    geometry.setAttribute('color',new THREE.BufferAttribute(c,3,true));
    geometry.setIndex(new THREE.BufferAttribute(faces,1));
    geometry.computeBoundingSphere();
    const layer = new THREE.Mesh(geometry, wash);
    layer.name = name;
    garden.add(layer);
  }
  if (cursor!==buffer.byteLength) throw Error('庭院数据长度不匹配');
  return garden;
}
