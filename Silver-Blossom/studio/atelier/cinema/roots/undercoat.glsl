// Optional: apply only on HEAD after complexion, prior to silhouette.
// Input: existing shaded linear RGB, position in model coordinates (Z up).
vec3 posteriorUndercoat(vec3 color, vec3 modelPoint) {
    float back = smoothstep(.038,.054,modelPoint.y);
    float scalp = smoothstep(1.478,1.494,modelPoint.z);
    float mid = 1.0 - smoothstep(.075,.095,abs(modelPoint.x+.106));
    float mask = scalp*back*mid;
    vec3 shade = vec3(.44,.397,.451)*(.85+.22*dot(color,vec3(.213,.715,.072)));
    return mix(color,shade,mask);
}
// If model has no additional object transform, use this call on the face:
// col=posteriorUndercoat(col,vec3(pWorld.x,-pWorld.z,pWorld.y));
