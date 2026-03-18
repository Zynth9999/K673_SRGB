// =============================================================================
//  Plugin for UCAL Pro
//  VID: 0x258A, PID: 0x010C, Interface: 1
//  Based on Sinowealth generic 75% keeb matches K673 pretty close.
// =============================================================================

export function Name()          { return "Redragon UCAL Pro K673"; }
export function Publisher()     { return "zynthrodak"; }
export function Documentation() { return "troubleshooting/brand-specific"; }
export function VendorId()      { return 0x258A; }
export function ProductId()     { return 0x010C; }
export function Type()          { return "hid"; }

export function Size()            { return [15, 6]; }
export function DefaultPosition() { return [120, 60]; }
export function DefaultScale()    { return 6.0; }

export function ControllableParameters() {
    return [
        {
            "property": "LightingMode",
            "label":    "Lighting Mode",
            "type":     "combobox",
            "values":   ["Canvas", "Forced Color"],
            "default":  "Canvas"
        },
        {
            "property": "forcedColor",
            "label":    "Forced Color",
            "type":     "color",
            "min":      "0",
            "max":      "360",
            "default":  "FFFFFF"
        },
        {
            "property": "shutdownColor",
            "label":    "Shutdown Color",
            "type":     "color",
            "min":      "0",
            "max":      "360",
            "default":  "000000"
        }
    ];
}

export function ConflictingProcesses() {
    return ["RedragonKeyboard.exe", "RedragonPro.exe", "RedragonCenter.exe"];
}
const vLedNames = [
    "Key: Escape",
    "Key: F1", "Key: F2", "Key: F3", "Key: F4",
    "Key: F5", "Key: F6", "Key: F7", "Key: F8",
    "Key: F9", "Key: F10", "Key: F11", "Key: F12",
    "Key: `",
    "Key: 1", "Key: 2", "Key: 3", "Key: 4", "Key: 5",
    "Key: 6", "Key: 7", "Key: 8", "Key: 9", "Key: 0",
    "Key: -", "Key: =", "Key: Backspace", "Key: Delete",
    "Key: Tab",
    "Key: Q", "Key: W", "Key: E", "Key: R", "Key: T",
    "Key: Y", "Key: U", "Key: I", "Key: O", "Key: P",
    "Key: [", "Key: ]", "Key: \\", "Key: Page Up",
    "Key: Caps Lock",
    "Key: A", "Key: S", "Key: D", "Key: F", "Key: G",
    "Key: H", "Key: J", "Key: K", "Key: L",
    "Key: ;", "Key: '", "Key: Enter", "Key: Page Down",
    "Key: Left Shift",
    "Key: Z", "Key: X", "Key: C", "Key: V", "Key: B",
    "Key: N", "Key: M", "Key: ,", "Key: .", "Key: /",
    "Key: Right Shift", "Key: Up Arrow",
    "Key: Left Control", "Key: Left Windows", "Key: Left Alt",
    "Key: Space",
    "Key: Right Alt", "Key: FN", "Key: Right Control",
    "Key: Left Arrow", "Key: Down Arrow", "Key: Right Arrow"
];

const vLeds = [
    0,    12, 18, 24, 30, 36, 42, 48, 54, 60, 66, 72, 78,
    1, 7, 13, 19, 25, 31, 37, 43, 49, 55, 61, 67, 73, 79, 91,
    2, 8, 14, 20, 26, 32, 38, 44, 50, 56, 62, 68, 74, 80, 92,
    3, 9, 15, 21, 27, 33, 39, 45, 51, 57, 63, 69,     81, 93,
    4, 10, 16, 22, 28, 34, 40, 46, 52, 58, 64,    82, 88,
    5, 11, 17,          35,           53, 59, 65, 83, 89, 95,
];

const vLedPositions = [
    [0,0],          [2,0],[3,0],[4,0],[5,0],[6,0],[7,0],[8,0],[9,0],[10,0],[11,0],[12,0],[13,0],
    [0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[7,1],[8,1],[9,1],[10,1],[11,1],[12,1],[13,1],[14,1],
    [0,2],[1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],[8,2],[9,2],[10,2],[11,2],[12,2],[13,2],[14,2],
    [0,3],[1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],[8,3],[9,3],[10,3],[11,3],       [13,3],[14,3],
    [0,4],      [2,4],[3,4],[4,4],[5,4],[6,4],[7,4],[8,4],[9,4],[10,4],[11,4],[12,4],[13,4],
    [0,5],[1,5],[2,5],                  [6,5],            [9,5],[10,5],[11,5],[12,5],[13,5],[14,5],
];

export function LedNames()     { return vLedNames; }
export function LedPositions() { return vLedPositions; }
export function Validate(endpoint) {
    return endpoint.interface === 1 && endpoint.usage === 0x0001 && endpoint.usage_page === 0xFF00 && endpoint.collection === 0x0006;
}

export function Initialize() {
    sendColors();
}

export function Render() {
    sendColors();
    device.pause(1);
}

export function Shutdown(SystemSuspending) {
    sendColors(SystemSuspending ? "#000000" : shutdownColor);
}
// SW Protocol
function sendColors(overrideColor) {
    const RGBData = [];

    for (let i = 0; i < vLeds.length; i++) {
        const x = vLedPositions[i][0];
        const y = vLedPositions[i][1];
        let color;

        if (overrideColor) {
            color = hexToRgb(overrideColor);
        } else if (LightingMode === "Forced Color") {
            color = hexToRgb(forcedColor);
        } else {
            color = device.color(x, y);
        }

        const slot = vLeds[i];
        RGBData[slot * 3]     = color[0];
        RGBData[slot * 3 + 1] = color[1];
        RGBData[slot * 3 + 2] = color[2];
    }

    // Sw header
    let packet = [0x06, 0x08, 0x00, 0x00, 0x01, 0x00, 0x7A, 0x01];
    packet = packet.concat(RGBData);

    device.send_report(packet, 520);
    device.pause(1);
}

function hexToRgb(hex) {
    const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return r ? [parseInt(r[1],16), parseInt(r[2],16), parseInt(r[3],16)] : [0,0,0];
}

export function ImageUrl() {
    return "https://drive.usercontent.google.com/download?id=1JzqewrxMixZFkPxsKfshgJUtmUiuftCK&export=view";
}
