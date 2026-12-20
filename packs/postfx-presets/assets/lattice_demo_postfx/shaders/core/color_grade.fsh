#version 150

uniform sampler2D SceneSampler;
uniform mat4 Preset;
in vec2 texCoord;
out vec4 fragColor;

void main() {
    vec4 scene = texture(SceneSampler, texCoord);
    vec4 grading = Preset[0];
    float vignette = Preset[1].x;
    float luminance = dot(scene.rgb, vec3(0.2126, 0.7152, 0.0722));
    vec3 color = mix(vec3(luminance), scene.rgb, grading.z);
    vec3 whiteBalance = 1.0 + grading.w * vec3(0.12, 0.02, -0.10);
    float edge = smoothstep(0.25, 0.92, length(texCoord - 0.5) * 1.4142135);
    color *= whiteBalance * grading.y * (1.0 - edge * vignette);
    fragColor = vec4(mix(scene.rgb, color, grading.x), scene.a);
}
