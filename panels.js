/* ============================================================================
 * panels.js — Exact Socket Maps & PCB SVG Schematics for Panel P13 & Panel P26
 * ============================================================================ */

window.TRAINER_PANELS = (function () {
  const P13_SOCKETS = [
    // EXT. CLOCK INPUT
    { id: "P13_1", num: "1", x: 122, y: 52, label: "EXT CLK GND", lx: 122, ly: 32 },
    { id: "P13_2", num: "2", x: 196, y: 52, label: "EXT CLK IN", lx: 196, ly: 32 },

    // EXT. POWER SUPPLY
    { id: "P13_3", num: "3", x: 504, y: 52, label: "EXT +5V", lx: 504, ly: 32 },
    { id: "P13_4", num: "4", x: 590, y: 52, label: "EXT GND", lx: 590, ly: 32 },
    { id: "P13_5", num: "5", x: 656, y: 52, label: "7495 Vcc(Q0)", lx: 682, ly: 52 },

    // HIGH (+5V) TAGS
    { id: "P13_6", num: "6", x: 58, y: 112, label: "HIGH (+5V)", lx: 30, ly: 112 },
    { id: "P13_15", num: "15", x: 58, y: 162, label: "HIGH (+5V)", lx: 30, ly: 162 },
    { id: "P13_20", num: "20", x: 58, y: 212, label: "HIGH (+5V)", lx: 30, ly: 212 },
    { id: "P13_26", num: "26", x: 58, y: 256, label: "HIGH (+5V)", lx: 30, ly: 256 },

    // LOW (GND) TAGS
    { id: "P13_35", num: "35", x: 58, y: 306, label: "LOW (GND)", lx: 30, ly: 306 },
    { id: "P13_41", num: "41", x: 58, y: 356, label: "LOW (GND)", lx: 30, ly: 356 },
    { id: "P13_47", num: "47", x: 58, y: 406, label: "LOW (GND)", lx: 30, ly: 406 },
    { id: "P13_53", num: "53", x: 58, y: 454, label: "LOW (GND)", lx: 30, ly: 454 },

    // JOHNSON COUNTER / T & JK FLIP FLOP (Two 7476 ICs)
    { id: "P13_7", num: "7", x: 118, y: 112, label: "J1 (FF1)", lx: 96, ly: 112 },
    { id: "P13_8", num: "8", x: 204, y: 112, label: "S (Common Preset, Active-LOW)", lx: 184, ly: 102 },
    { id: "P13_9", num: "9", x: 282, y: 112, label: "Q1 (FF1 Out)", lx: 282, ly: 92 },
    { id: "P13_10", num: "10", x: 422, y: 112, label: "Q3 (Pre-wired to J4)", lx: 422, ly: 92 },

    { id: "P13_16", num: "16", x: 118, y: 162, label: "K1 (FF1)", lx: 96, ly: 162 },
    { id: "P13_17", num: "17", x: 282, y: 162, label: "Q1' (FF1 Inv Out)", lx: 260, ly: 152 },

    { id: "P13_21", num: "21", x: 118, y: 212, label: "J2 (FF2)", lx: 96, ly: 212 },
    { id: "P13_22", num: "22", x: 282, y: 212, label: "Q2 (Pre-wired to J3)", lx: 260, ly: 202 },
    { id: "P13_23", num: "23", x: 432, y: 212, label: "Q4 (FF4 Out)", lx: 432, ly: 192 },

    { id: "P13_27", num: "27", x: 118, y: 256, label: "K2 (FF2)", lx: 96, ly: 256 },
    { id: "P13_28", num: "28", x: 204, y: 256, label: "R (Common Clear, Active-LOW)", lx: 228, ly: 262 },
    { id: "P13_29", num: "29", x: 416, y: 256, label: "Q4' (FF4 Inv Out)", lx: 394, ly: 244 },
    { id: "P13_30", num: "30", x: 460, y: 256, label: "CLK (Common 7476 Clock)", lx: 460, ly: 235 },

    // SHIFT REGISTER (4 BIT) 7495
    { id: "P13_11", num: "11", x: 500, y: 110, label: "7495 A (Parallel In)", lx: 486, ly: 94 },
    { id: "P13_12", num: "12", x: 548, y: 110, label: "7495 Serial In (ser)", lx: 534, ly: 94 },
    { id: "P13_13", num: "13", x: 598, y: 110, label: "7495 Mode", lx: 584, ly: 94 },
    { id: "P13_14", num: "14", x: 656, y: 110, label: "7495 QA", lx: 682, ly: 110 },
    { id: "P13_18", num: "18", x: 500, y: 158, label: "7495 B (Parallel In)", lx: 486, ly: 142 },
    { id: "P13_19", num: "19", x: 656, y: 158, label: "7495 QB", lx: 682, ly: 158 },
    { id: "P13_24", num: "24", x: 500, y: 206, label: "7495 C (Parallel In)", lx: 486, ly: 190 },
    { id: "P13_25", num: "25", x: 656, y: 206, label: "7495 QC", lx: 682, ly: 206 },
    { id: "P13_31", num: "31", x: 500, y: 256, label: "7495 D (Parallel In)", lx: 486, ly: 240 },
    { id: "P13_32", num: "32", x: 548, y: 256, label: "7495 CLK1 (Shift)", lx: 532, ly: 240 },
    { id: "P13_33", num: "33", x: 598, y: 256, label: "7495 CLK2 (Load)", lx: 582, ly: 240 },
    { id: "P13_34", num: "34", x: 656, y: 256, label: "7495 QD", lx: 682, ly: 256 },

    // SR FLIP FLOP (7400)
    { id: "P13_36", num: "36", x: 118, y: 306, label: "SR 7400 S (NAND1 In1)", lx: 96, ly: 306 },
    { id: "P13_37", num: "37", x: 192, y: 306, label: "7400 NAND1 Out = (36·42)'", lx: 170, ly: 302 },
    { id: "P13_38", num: "38", x: 266, y: 306, label: "7400 NAND2 Out = (42·48)'", lx: 280, ly: 318 },
    { id: "P13_42", num: "42", x: 118, y: 356, label: "SR 7400 CLK / EN (NAND1&2 In)", lx: 96, ly: 356 },
    { id: "P13_43", num: "43", x: 266, y: 356, label: "SR 7400 Q Output", lx: 280, ly: 368 },
    { id: "P13_48", num: "48", x: 118, y: 400, label: "SR 7400 R (NAND2 In2)", lx: 96, ly: 400 },
    { id: "P13_49", num: "49", x: 266, y: 400, label: "SR 7400 Q' Output", lx: 280, ly: 406 },

    // D FLIP FLOP (7474)
    { id: "P13_54", num: "54", x: 118, y: 446, label: "7474 R (Clear, Active-LOW)", lx: 96, ly: 446 },
    { id: "P13_55", num: "55", x: 192, y: 446, label: "7474 S (Preset, Active-LOW)", lx: 212, ly: 438 },
    { id: "P13_56", num: "56", x: 266, y: 446, label: "7474 Q' Output (Top!)", lx: 280, ly: 458 },
    { id: "P13_59", num: "59", x: 118, y: 492, label: "7474 D Input", lx: 96, ly: 492 },
    { id: "P13_60", num: "60", x: 266, y: 492, label: "7474 Q Output (Bottom!)", lx: 280, ly: 504 },

    // BINARY COUNTER (4 Bit) 7493
    { id: "P13_39", num: "39", x: 320, y: 306, label: "CLK Rail Tap", lx: 298, ly: 306 },
    { id: "P13_44", num: "44", x: 320, y: 356, label: "7493 CLK0 (÷2 Input)", lx: 298, ly: 356 },
    { id: "P13_45", num: "45", x: 448, y: 356, label: "7493 Q0 (LSB)", lx: 468, ly: 356 },
    { id: "P13_50", num: "50", x: 320, y: 404, label: "7493 CLK1 (÷8 Input)", lx: 298, ly: 404 },
    { id: "P13_51", num: "51", x: 448, y: 404, label: "7493 Q1 (2^1)", lx: 468, ly: 404 },
    { id: "P13_57", num: "57", x: 448, y: 448, label: "7493 Q2 (2^2)", lx: 468, ly: 448 },
    { id: "P13_62", num: "62", x: 320, y: 492, label: "7493 Reset (Active-HIGH)", lx: 298, ly: 492 },
    { id: "P13_61", num: "61", x: 448, y: 492, label: "7493 Q3 (MSB, 2^3)", lx: 468, ly: 492 },

    // LED DRIVER (7404)
    { id: "P13_40", num: "40", x: 518, y: 308, label: "LED1 Input (Active-HIGH)", lx: 494, ly: 308 },
    { id: "P13_46", num: "46", x: 518, y: 356, label: "LED2 Input (Active-HIGH)", lx: 494, ly: 356 },
    { id: "P13_52", num: "52", x: 518, y: 404, label: "LED3 Input (Active-HIGH)", lx: 494, ly: 404 },
    { id: "P13_58", num: "58", x: 518, y: 452, label: "LED4 Input (Active-HIGH)", lx: 494, ly: 452 },
    { id: "P13_63", num: "63", x: 518, y: 494, label: "Spare 7404 NOT Input", lx: 494, ly: 494 },
    { id: "P13_64", num: "64", x: 644, y: 494, label: "Spare 7404 NOT Output", lx: 672, ly: 494 },
  ];

  const P13_LEDS = [
    { id: "P13_LED1", label: "LED1", x: 676, y: 308 },
    { id: "P13_LED2", label: "LED2", x: 676, y: 356 },
    { id: "P13_LED3", label: "LED3", x: 676, y: 404 },
    { id: "P13_LED4", label: "LED4", x: 676, y: 452 },
  ];

  function buildP13Svg() {
    let s = `<svg class="panel-svg" viewBox="0 0 720 540" xmlns="http://www.w3.org/2000/svg">`;
    // Background color zones matching photo
    s += `
      <rect x="0" y="0" width="84" height="276" fill="#9ec0d9"/>
      <rect x="0" y="276" width="84" height="238" fill="#8eb7a3"/>
      <rect x="84" y="0" width="398" height="276" fill="#9ec0d9"/>
      <rect x="84" y="0" width="154" height="74" fill="#c7ced3"/>
      <rect x="482" y="0" width="132" height="74" fill="#8eb7a3"/>
      <rect x="482" y="74" width="238" height="202" fill="#c7ced3"/>
      <rect x="614" y="0" width="106" height="74" fill="#c7ced3"/>
      <rect x="84" y="276" width="206" height="142" fill="#c7ced3"/>
      <rect x="84" y="418" width="206" height="96" fill="#c7ced3"/>
      <rect x="290" y="276" width="192" height="238" fill="#8eb7a3"/>
      <rect x="482" y="276" width="238" height="238" fill="#9ec0d9"/>
      <rect x="0" y="514" width="720" height="26" fill="#8eb7a3"/>
    `;

    // Section divider borders
    s += `
      <g stroke="#1f2937" stroke-width="1.3" fill="none">
        <line x1="84" y1="0" x2="84" y2="514"/>
        <line x1="0" y1="276" x2="720" y2="276"/>
        <line x1="84" y1="74" x2="238" y2="74"/>
        <line x1="238" y1="0" x2="238" y2="74"/>
        <line x1="482" y1="0" x2="482" y2="514"/>
        <line x1="482" y1="74" x2="614" y2="74"/>
        <line x1="614" y1="0" x2="614" y2="74"/>
        <line x1="84" y1="418" x2="290" y2="418"/>
        <line x1="290" y1="276" x2="290" y2="514"/>
        <line x1="0" y1="514" x2="720" y2="514"/>
      </g>
    `;

    // Section Titles
    s += `
      <g font-family="Inter, Arial, sans-serif" font-weight="800" fill="#111827" text-anchor="middle">
        <text x="42" y="50" font-size="11">HIGH(+5V)</text>
        <text x="42" y="64" font-size="11">TAGS</text>
        <text x="42" y="492" font-size="10">LOW (GND)</text>
        <text x="42" y="505" font-size="10">TAGS</text>
        <text x="161" y="18" font-size="11">EXT. CLOCK INPUT</text>
        <text x="166" y="88" font-size="11">T &amp; JK FLIP FLOP</text>
        <text x="352" y="52" font-size="13" letter-spacing="0.5">JOHNSON COUNTER</text>
        <text x="548" y="18" font-size="11">EXT. POWER SUPPLY</text>
        <text x="187" y="290" font-size="11">SR FLIP FLOP</text>
        <text x="187" y="431" font-size="11">D FLIP FLOP</text>
        <text x="394" y="291" font-size="11">BINARY COUNTER</text>
        <text x="394" y="304" font-size="10">(4 Bit)</text>
        <text x="600" y="508" font-size="11">LED DRIVER</text>
        <text x="360" y="531" font-size="12" letter-spacing="0.6">FLIP FLOPS, COUNTER, SHIFT REGISTER EXPT. PANEL / P13</text>
      </g>
      <g font-family="Inter, Arial, sans-serif" font-weight="800" fill="#111827" font-size="10" text-anchor="middle">
        <text x="706" y="70">S</text><text x="706" y="83">H</text><text x="706" y="96">I</text>
        <text x="706" y="109">F</text><text x="706" y="122">T</text><text x="706" y="140">R</text>
        <text x="706" y="153">E</text><text x="706" y="166">G</text><text x="706" y="179">I</text>
        <text x="706" y="192">S</text><text x="706" y="205">T</text><text x="706" y="218">E</text>
        <text x="706" y="231">R</text><text x="706" y="250" font-size="9">(4 BIT)</text>
      </g>
    `;

    // HIGH / LOW Tag vertical rails + GND symbols
    s += `
      <g stroke="#111827" stroke-width="1.3" fill="none">
        <line x1="58" y1="112" x2="58" y2="256"/>
        <line x1="58" y1="306" x2="58" y2="474"/>
        <line x1="48" y1="474" x2="68" y2="474"/>
        <line x1="52" y1="478" x2="64" y2="478"/>
        <line x1="55" y1="482" x2="61" y2="482"/>
        <!-- EXT CLK GND & arrow -->
        <polyline points="122,52 142,52 142,64"/>
        <line x1="134" y1="64" x2="150" y2="64"/>
        <line x1="137" y1="67" x2="147" y2="67"/>
        <line x1="196" y1="52" x2="232" y2="52"/>
        <polyline points="227,48 232,52 227,56"/>
        <!-- EXT PWR GND -->
        <polyline points="590,52 572,52 572,64"/>
        <line x1="564" y1="64" x2="580" y2="64"/>
        <line x1="567" y1="67" x2="577" y2="67"/>
      </g>
      <g font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="700" fill="#111827">
        <text x="136" y="47">GND</text>
        <text x="212" y="47">CLK</text>
        <text x="518" y="55">+5V</text>
        <text x="550" y="55">GND</text>
      </g>
    `;

    // TWO 7476 ICs + EXACT PRE-WIRED TRACES (matching ics_zoom.png)
    s += `
      <g stroke="#111827" stroke-width="1.4" fill="none">
        <!-- Left 7476 -->
        <rect x="166" y="138" width="84" height="102" fill="#b4d0e4"/>
        <!-- Right 7476 -->
        <rect x="322" y="138" width="82" height="102" fill="#b4d0e4"/>

        <!-- J1, K1, J2, K2 to sockets 7, 16, 21, 27 -->
        <polyline points="118,112 148,112 148,150 166,150"/>
        <line x1="118" y1="162" x2="166" y2="162"/>
        <line x1="118" y1="212" x2="166" y2="212"/>
        <polyline points="118,256 148,256 148,226 166,226"/>

        <!-- Common S (socket 8 -> left S & right S) -->
        <line x1="204" y1="112" x2="204" y2="138"/>
        <circle cx="204" cy="130" r="2.2" fill="#111827"/>
        <path d="M 204 130 L 254 130 Q 260 138 266 130 L 300 130 Q 306 138 312 130 L 352 130 L 352 138"/>

        <!-- Common R (socket 28 -> left R & right R) -->
        <line x1="204" y1="256" x2="204" y2="240"/>
        <circle cx="204" cy="245" r="2.2" fill="#111827"/>
        <polyline points="204,245 362,245 362,240"/>

        <!-- Q1 (socket 9) & Q1' (socket 17) -->
        <polyline points="250,150 260,150 260,112 282,112"/>
        <line x1="250" y1="162" x2="282" y2="162"/>

        <!-- Pre-wired FF2 -> FF3: Q2 (22) -> J3 and Q2' -> K3 -->
        <line x1="250" y1="212" x2="322" y2="212"/>
        <line x1="250" y1="226" x2="322" y2="226"/>

        <!-- Pre-wired FF3 -> FF4: Q3 -> 10 -> J4, and Q3' -> K4 -->
        <polyline points="404,162 414,162 414,112 422,112"/>
        <polyline points="414,112 308,112 308,162 322,162"/>
        <polyline points="392,138 392,121 314,121 314,150 322,150"/>

        <!-- Q4 (23) & Q4' (29) -->
        <line x1="404" y1="212" x2="432" y2="212"/>
        <polyline points="392,240 392,256 416,256"/>

        <!-- CLK fork symbols on left 7476, right 7476, and socket 30 -->
        <line x1="145" y1="186" x2="166" y2="186"/>
        <polyline points="139,181 145,186 139,191"/>
        <line x1="302" y1="186" x2="322" y2="186"/>
        <polyline points="296,181 302,186 296,191"/>
        <polyline points="460,256 446,256 446,232"/>
        <polyline points="440,226 446,232 452,226"/>
      </g>
      <g font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="800" fill="#111827">
        <text x="170" y="153">J1</text><text x="170" y="166">K1</text>
        <text x="170" y="215">J2</text><text x="170" y="229">K2</text>
        <text x="200" y="150">S</text><text x="200" y="234">R</text>
        <text x="231" y="153">Q1</text><text x="231" y="166">Q1'</text>
        <text x="231" y="215">Q2</text><text x="231" y="229">Q2'</text>
        <text x="208" y="187" text-anchor="middle" font-size="10">7476</text>
        <text x="208" y="198" text-anchor="middle" font-size="8.5">(2 FFs)</text>
        <text x="142" y="179" font-size="8.5">CLK</text>

        <text x="326" y="153">K4</text><text x="326" y="166">J4</text>
        <text x="326" y="215">J3</text><text x="326" y="229">K3</text>
        <text x="350" y="150">S</text><text x="358" y="234">R</text>
        <text x="383" y="153">Q3'</text><text x="385" y="166">Q3</text>
        <text x="385" y="215">Q4</text><text x="383" y="229">Q4'</text>
        <text x="364" y="187" text-anchor="middle" font-size="10">7476</text>
        <text x="364" y="198" text-anchor="middle" font-size="8.5">(2 FFs)</text>
        <text x="298" y="179" font-size="8.5">CLK</text>
        <text x="438" y="221" font-size="8.5">CLK</text>
      </g>
    `;

    // SHIFT REGISTER 7495 IC
    s += `
      <g stroke="#111827" stroke-width="1.3" fill="none">
        <rect x="526" y="132" width="102" height="104" fill="#d8dee3"/>
        <polyline points="500,110 518,110 518,144 526,144"/>
        <line x1="500" y1="158" x2="526" y2="158"/>
        <line x1="500" y1="206" x2="526" y2="206"/>
        <polyline points="500,256 518,256 518,224 526,224"/>
        <polyline points="548,110 558,110 558,132"/>
        <polyline points="598,110 588,110 588,132"/>
        <polyline points="548,256 558,256 558,236"/>
        <polyline points="598,256 588,256 588,236"/>
        <polyline points="656,52 634,52 634,142 628,142"/>
        <polyline points="656,110 640,110 640,152 628,152"/>
        <polyline points="656,158 640,158 640,174 628,174"/>
        <polyline points="656,206 640,206 640,196 628,196"/>
        <polyline points="656,256 640,256 640,220 628,220"/>
      </g>
      <g font-family="Inter, Arial, sans-serif" font-size="8.5" font-weight="800" fill="#111827">
        <text x="530" y="148">A</text><text x="530" y="162">B</text>
        <text x="530" y="208">C</text><text x="530" y="226">D</text>
        <text x="550" y="143">ser</text><text x="576" y="143">mode</text>
        <text x="540" y="232">CLK1</text><text x="576" y="232">CLK2</text>
        <text x="608" y="155">QA</text><text x="608" y="177">QB</text>
        <text x="608" y="199">QC</text><text x="608" y="222">QD</text>
        <text x="577" y="182" text-anchor="middle" font-size="10">7495</text>
        <text x="577" y="194" text-anchor="middle" font-size="8.5">(74195)</text>
      </g>
    `;

    // SR FLIP FLOP (7400 - 4 NAND Gates)
    s += `
      <g stroke="#111827" stroke-width="1.3" fill="none">
        <!-- NAND 1 (top-left) -->
        <path d="M 152 320 L 166 320 A 11 11 0 0 1 166 342 L 152 342 Z" fill="#d8dee3"/>
        <circle cx="179" cy="331" r="2.6" fill="#d8dee3"/>
        <!-- NAND 2 (bottom-left) -->
        <path d="M 152 372 L 166 372 A 11 11 0 0 1 166 394 L 152 394 Z" fill="#d8dee3"/>
        <circle cx="179" cy="383" r="2.6" fill="#d8dee3"/>
        <!-- NAND 3 (top-right) -->
        <path d="M 208 340 L 222 340 A 11 11 0 0 1 222 362 L 208 362 Z" fill="#d8dee3"/>
        <circle cx="235" cy="351" r="2.6" fill="#d8dee3"/>
        <!-- NAND 4 (bottom-right) -->
        <path d="M 208 386 L 222 386 A 11 11 0 0 1 222 408 L 208 408 Z" fill="#d8dee3"/>
        <circle cx="235" cy="397" r="2.6" fill="#d8dee3"/>

        <!-- S (36) -> NAND1 -->
        <polyline points="118,306 118,325 152,325"/>
        <!-- EN/CLK (42) -> NAND1 & NAND2 -->
        <line x1="118" y1="356" x2="140" y2="356"/>
        <circle cx="140" cy="356" r="2" fill="#111827"/>
        <polyline points="140,356 140,337 152,337"/>
        <polyline points="140,356 140,377 152,377"/>
        <!-- R (48) -> NAND2 -->
        <polyline points="118,400 134,400 134,389 152,389"/>
        <!-- NAND1 out -> 37 & NAND3 -->
        <polyline points="182,331 192,331 192,306"/>
        <circle cx="192" cy="331" r="2" fill="#111827"/>
        <polyline points="192,331 192,345 208,345"/>
        <!-- NAND2 out -> 38 & NAND4 -->
        <polyline points="182,383 188,383 188,402 208,402"/>
        <polyline points="188,383 188,322 246,322 246,306 266,306"/>
        <!-- Cross-coupled feedback -->
        <line x1="238" y1="351" x2="266" y2="351"/>
        <line x1="238" y1="397" x2="266" y2="397"/>
        <circle cx="246" cy="351" r="2" fill="#111827"/>
        <circle cx="246" cy="397" r="2" fill="#111827"/>
        <polyline points="246,351 246,368 202,382 202,391 208,391"/>
        <polyline points="246,397 246,380 202,366 202,357 208,357"/>
      </g>
      <g font-family="Inter, Arial, sans-serif" font-size="9" font-weight="800" fill="#111827">
        <text x="134" y="322">S</text>
        <text x="132" y="408">R</text>
        <text x="152" y="362" font-size="9.5">7400</text>
        <text x="242" y="366">Q</text>
        <text x="240" y="392">Q'</text>
      </g>
    `;

    // D FLIP FLOP (7474)
    s += `
      <g stroke="#111827" stroke-width="1.3" fill="none">
        <rect x="150" y="460" width="84" height="44" fill="#d8dee3"/>
        <polyline points="118,446 156,446 156,460"/>
        <line x1="192" y1="446" x2="192" y2="460"/>
        <line x1="118" y1="492" x2="150" y2="492"/>
        <polyline points="266,446 226,446 226,460"/>
        <line x1="234" y1="492" x2="266" y2="492"/>
      </g>
      <g font-family="Inter, Arial, sans-serif" font-size="9" font-weight="800" fill="#111827">
        <text x="155" y="472">R</text><text x="188" y="472">S</text><text x="218" y="472">Q'</text>
        <text x="155" y="495">D</text><text x="218" y="495">Q</text>
        <text x="192" y="486" text-anchor="middle">7474</text>
        <text x="192" y="497" text-anchor="middle" font-size="8">(1 FF)</text>
      </g>
    `;

    // BINARY COUNTER (7493)
    s += `
      <g stroke="#111827" stroke-width="1.3" fill="none">
        <rect x="356" y="330" width="60" height="174" fill="#a8ccb9"/>
        <polyline points="320,306 346,306 346,292"/>
        <polyline points="340,286 346,292 352,286"/>
        <line x1="320" y1="356" x2="356" y2="356"/>
        <line x1="320" y1="404" x2="356" y2="404"/>
        <line x1="320" y1="492" x2="356" y2="492"/>
        <line x1="416" y1="356" x2="448" y2="356"/>
        <line x1="416" y1="404" x2="448" y2="404"/>
        <line x1="416" y1="448" x2="448" y2="448"/>
        <line x1="416" y1="492" x2="448" y2="492"/>
      </g>
      <g font-family="Inter, Arial, sans-serif" font-size="9" font-weight="800" fill="#111827">
        <text x="330" y="317" font-size="8.5">CLK</text>
        <text x="386" y="344" text-anchor="middle" font-size="10">7493</text>
        <text x="360" y="360">CLK0</text><text x="360" y="408">CLK1</text><text x="360" y="496">Reset</text>
        <text x="401" y="360">Q0</text><text x="401" y="408">Q1</text>
        <text x="401" y="452">Q2</text><text x="401" y="496">Q3</text>
      </g>
    `;

    // LED DRIVER (7404 + 390E resistors + +5V rail + Spare NOT gate 63->64)
    const ledYs = [308, 356, 404, 452];
    s += `<g stroke="#111827" stroke-width="1.3" fill="none">`;
    s += `<rect x="546" y="294" width="44" height="176" fill="#b4d0e4"/>`;
    s += `<line x1="654" y1="286" x2="704" y2="286"/>`;
    s += `<line x1="696" y1="286" x2="696" y2="452"/>`;
    ledYs.forEach((y) => {
      s += `
        <line x1="518" y1="${y}" x2="554" y2="${y}"/>
        <polygon points="554,${y - 9} 574,${y} 554,${y + 9}" fill="#e2e8f0"/>
        <circle cx="578" cy="${y}" r="3" fill="#e2e8f0"/>
        <polyline points="581,${y} 602,${y} 605,${y - 5} 611,${y + 5} 617,${y - 5} 623,${y + 5} 626,${y} 662,${y}"/>
        <line x1="688" y1="${y}" x2="696" y2="${y}"/>
      `;
    });
    // Spare NOT gate 63 -> 64
    s += `
      <line x1="518" y1="494" x2="564" y2="494"/>
      <polygon points="564,485 586,494 564,503" fill="#e2e8f0"/>
      <circle cx="590" cy="494" r="3" fill="#e2e8f0"/>
      <line x1="593" y1="494" x2="644" y2="494"/>
    `;
    s += `</g>`;

    s += `<g font-family="Inter, Arial, sans-serif" font-size="8.5" font-weight="800" fill="#111827">`;
    s += `<text x="568" y="290" text-anchor="middle" font-size="10">7404</text>`;
    s += `<text x="676" y="284" text-anchor="middle" font-size="8">+5V</text>`;
    ledYs.forEach((y, idx) => {
      s += `<text x="614" y="${y - 7}" text-anchor="middle" font-size="8">390E</text>`;
      s += `<text x="676" y="${y + 21}" text-anchor="middle" font-size="8.5">LED${idx + 1}</text>`;
    });
    s += `</g>`;

    // Socket numbers printed next to every socket
    s += `<g font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="800" fill="#111827" text-anchor="middle">`;
    P13_SOCKETS.forEach((pk) => {
      s += `<text x="${pk.lx}" y="${pk.ly + 3}">${pk.num}</text>`;
    });
    s += `</g></svg>`;
    return s;
  }

  /* ========================= PANEL P26 ========================= */
  const P26_SOCKETS = [
    // ANALOG VOLTAGE SOURCES P1-P4
    { id: "P26_1", num: "1", x: 152, y: 66, label: "P1 Analog Voltage (-5V to +5V)", lx: 174, ly: 56 },
    { id: "P26_2", num: "2", x: 152, y: 128, label: "P2 Analog Voltage (-5V to +5V)", lx: 174, ly: 118 },
    { id: "P26_3", num: "3", x: 152, y: 190, label: "P3 Analog Voltage (-5V to +5V)", lx: 174, ly: 180 },
    { id: "P26_4", num: "4", x: 152, y: 252, label: "P4 Analog Voltage (-5V to +5V)", lx: 174, ly: 242 },

    // IC 4051 MUX/DMUX CHANNELS (Left col = Even 0,2,4,6; Right col = Odd 1,3,5,7)
    { id: "P26_9", num: "9", x: 214, y: 124, label: "IC4051 Ch 0 (Even)", lx: 194, ly: 138 },
    { id: "P26_17", num: "17", x: 266, y: 124, label: "IC4051 Ch 1 (Odd)", lx: 244, ly: 108 },
    { id: "P26_10", num: "10", x: 214, y: 172, label: "IC4051 Ch 2 (Even)", lx: 194, ly: 186 },
    { id: "P26_18", num: "18", x: 266, y: 172, label: "IC4051 Ch 3 (Odd)", lx: 244, ly: 156 },
    { id: "P26_11", num: "11", x: 214, y: 220, label: "IC4051 Ch 4 (Even)", lx: 194, ly: 234 },
    { id: "P26_19", num: "19", x: 266, y: 220, label: "IC4051 Ch 5 (Odd)", lx: 244, ly: 204 },
    { id: "P26_12", num: "12", x: 214, y: 266, label: "IC4051 Ch 6 (Even)", lx: 194, ly: 280 },
    { id: "P26_20", num: "20", x: 266, y: 266, label: "IC4051 Ch 7 (Odd)", lx: 244, ly: 282 },

    // IC 4051 SELECT & INHIBIT
    { id: "P26_25", num: "25", x: 298, y: 66, label: "Select A (LSB, 10k Pull-down)", lx: 298, ly: 46 },
    { id: "P26_26", num: "26", x: 364, y: 66, label: "Select B (2^1, 10k Pull-down)", lx: 364, ly: 46 },
    { id: "P26_27", num: "27", x: 430, y: 66, label: "Select C (MSB, 10k Pull-down)", lx: 430, ly: 46 },
    { id: "P26_28", num: "28", x: 496, y: 66, label: "INH (Active-HIGH — Tie to GND to Enable!)", lx: 496, ly: 46 },

    // IC 4051 COMMON OUTPUT
    { id: "P26_32", num: "32", x: 332, y: 266, label: "MUX O/P (DMUX I/P)", lx: 360, ly: 256 },

    // EXT POWER SUPPLY & REGULATED +5V / GND
    { id: "P26_29", num: "29", x: 572, y: 74, label: "EXT +12V", lx: 594, ly: 58 },
    { id: "P26_30", num: "30", x: 572, y: 128, label: "EXT GND", lx: 594, ly: 112 },
    { id: "P26_31", num: "31", x: 572, y: 174, label: "EXT -12V", lx: 594, ly: 174 },
    { id: "P26_39", num: "39", x: 638, y: 54, label: "GND", lx: 616, ly: 54 },
    { id: "P26_40", num: "40", x: 682, y: 118, label: "Regulated +5V", lx: 658, ly: 102 },
    { id: "P26_41", num: "41", x: 682, y: 168, label: "Regulated +5V", lx: 658, ly: 152 },

    // FLASH ADC (3 bit)
    { id: "P26_33", num: "33", x: 392, y: 298, label: "ADC I/P (0 - 5V)", lx: 392, ly: 278 },
    { id: "P26_34", num: "34", x: 392, y: 348, label: "ADC GND", lx: 368, ly: 348 },
    { id: "P26_35", num: "35", x: 676, y: 224, label: "3-Bit ADC LSB (A0)", lx: 696, ly: 244 },
    { id: "P26_36", num: "36", x: 676, y: 286, label: "3-Bit ADC Mid (A1)", lx: 696, ly: 306 },
    { id: "P26_37", num: "37", x: 676, y: 348, label: "3-Bit ADC MSB (A2)", lx: 696, ly: 368 },

    // DAC (4 bit) — WEIGHTED BINARY & R-2R
    { id: "P26_5", num: "5", x: 74, y: 316, label: "Weighted DAC B3 (MSB, 10K)", lx: 52, ly: 316 },
    { id: "P26_6", num: "6", x: 74, y: 364, label: "Weighted DAC B2 (20K)", lx: 52, ly: 364 },
    { id: "P26_7", num: "7", x: 74, y: 412, label: "Weighted DAC B1 (40K)", lx: 52, ly: 412 },
    { id: "P26_8", num: "8", x: 74, y: 460, label: "Weighted DAC B0 (LSB, 80K)", lx: 52, ly: 460 },
    { id: "P26_21", num: "21", x: 280, y: 320, label: "Weighted DAC O/P (0-5V)", lx: 302, ly: 308 },
    { id: "P26_38", num: "38", x: 676, y: 400, label: "R-2R DAC O/P (0-5V)", lx: 650, ly: 396 },
  ];

  const P26_LEDS = [
    { id: "P26_ADC_L0", label: "A0", x: 626, y: 210 },
    { id: "P26_ADC_L1", label: "A1", x: 626, y: 272 },
    { id: "P26_ADC_L2", label: "A2", x: 626, y: 334 },
  ];

  const P26_POTS = [
    { id: "P1", socketId: "P26_1", x: 56, y: 66, defaultVal: 1.0 },
    { id: "P2", socketId: "P26_2", x: 56, y: 128, defaultVal: 2.0 },
    { id: "P3", socketId: "P26_3", x: 56, y: 190, defaultVal: 3.0 },
    { id: "P4", socketId: "P26_4", x: 56, y: 252, defaultVal: 4.0 },
  ];

  const P26_R2R_SWITCHES = [
    { id: "B1", bitIndex: 3, label: "B1 (MSB)", x: 422, y: 466 },
    { id: "B2", bitIndex: 2, label: "B2", x: 488, y: 466 },
    { id: "B3", bitIndex: 1, label: "B3", x: 554, y: 466 },
    { id: "B4", bitIndex: 0, label: "B4 (LSB)", x: 620, y: 466 },
  ];

  function buildP26Svg() {
    let s = `<svg class="panel-svg" viewBox="0 0 720 540" xmlns="http://www.w3.org/2000/svg">`;
    // Background color zones matching photo of Panel P26
    s += `
      <rect x="0" y="0" width="720" height="28" fill="#b4d0e4"/>
      <rect x="0" y="28" width="540" height="260" fill="#9ec0d9"/>
      <rect x="540" y="28" width="66" height="162" fill="#8eb7a3"/>
      <rect x="606" y="28" width="114" height="162" fill="#9ec0d9"/>
      <rect x="374" y="190" width="346" height="194" fill="#c7a9b3"/>
      <rect x="0" y="288" width="374" height="252" fill="#d8dce0"/>
      <rect x="374" y="384" width="346" height="156" fill="#d8dce0"/>
    `;

    // Section borders
    s += `
      <g stroke="#1f2937" stroke-width="1.3" fill="none">
        <line x1="0" y1="28" x2="720" y2="28"/>
        <line x1="186" y1="28" x2="186" y2="288"/>
        <line x1="0" y1="288" x2="374" y2="288"/>
        <line x1="374" y1="190" x2="374" y2="384"/>
        <line x1="374" y1="190" x2="720" y2="190"/>
        <line x1="374" y1="384" x2="720" y2="384"/>
        <line x1="540" y1="28" x2="540" y2="190"/>
        <line x1="606" y1="28" x2="606" y2="190"/>
      </g>
    `;

    // Titles
    s += `
      <g font-family="Inter, Arial, sans-serif" font-weight="800" fill="#111827" text-anchor="middle">
        <text x="360" y="19" font-size="13" letter-spacing="0.4">ANALOG MUX, DEMUX, ADC &amp; DAC   EXPT. PANEL / P26</text>
        <text x="573" y="42" font-size="9" fill="#7c2d12">Ext. Power</text>
        <text x="573" y="52" font-size="9" fill="#7c2d12">Supply</text>
        <text x="234" y="92" font-size="10">Mux I/P</text>
        <text x="234" y="103" font-size="10">Dmux O/P</text>
        <text x="458" y="128" font-size="11">Mux (8 : 1)</text>
        <text x="458" y="142" font-size="11">Dmux (1 : 8)</text>
        <text x="332" y="290" font-size="8.5">MUX O/P</text>
        <text x="332" y="299" font-size="8.5">DMUX I/P</text>
        <text x="278" y="298" font-size="7.5">(MAX +5V -5V)</text>
        <text x="562" y="366" font-size="11">FLASH</text>
        <text x="562" y="378" font-size="10">ADC (3 bit)</text>
        <text x="684" y="202" font-size="9.5">3 Bit ADC</text>
        <text x="696" y="264" font-size="9">Digital</text>
        <text x="696" y="275" font-size="9">O/P</text>
        <text x="696" y="286" font-size="8.5">(TTL)</text>
        <text x="310" y="476" font-size="12">DAC ( 4 bit)</text>
        <text x="220" y="524" font-size="11">Weighted Binary</text>
        <text x="372" y="524" font-size="11">R-2R</text>
        <text x="48" y="302" font-size="9">DAC I/P</text>
        <text x="48" y="312" font-size="9">(TTL)</text>
        <text x="218" y="314" font-size="9.5">DAC O/P</text>
        <text x="218" y="325" font-size="9">(0 - 5V)</text>
        <text x="676" y="424" font-size="9">DAC O/P</text>
        <text x="676" y="434" font-size="8.5">(0 - 5V)</text>
      </g>
    `;

    // Potentiometer symbols P1-P4
    const potYs = [66, 128, 190, 252];
    s += `<g stroke="#111827" stroke-width="1.2" fill="none">`;
    potYs.forEach((y, i) => {
      s += `
        <polyline points="110,${y - 20} 110,${y - 11} 105,${y - 8} 115,${y - 3} 105,${y + 2} 115,${y + 7} 110,${y + 10} 110,${y + 20}"/>
        <line x1="117" y1="${y}" x2="152" y2="${y}"/>
        <polyline points="122,${y - 4} 117,${y} 122,${y + 4}"/>
      `;
    });
    s += `</g>`;
    s += `<g font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="800" fill="#111827">`;
    potYs.forEach((y, i) => {
      s += `<text x="132" y="${y - 12}">P${i + 1}</text><text x="118" y="${y - 2}" font-size="8">10K</text>`;
    });
    s += `</g>`;

    // IC 4051 Box + EXACT INTERLEAVED CHANNEL TRACES + 10K PULL-DOWNS (matching p26_4051_zoom.png)
    s += `
      <g stroke="#111827" stroke-width="1.3" fill="none">
        <rect x="314" y="106" width="60" height="134" fill="#b4d0e4"/>

        <!-- Even channels (left col: 9,10,11,12) -> 0, 2, 4, 6 -->
        <polyline points="214,124 214,104 294,104 294,122 314,122"/>
        <polyline points="214,172 214,148 294,148 294,154 314,154"/>
        <polyline points="214,220 214,196 294,196 294,186 314,186"/>
        <polyline points="214,266 214,238 294,238 294,216 314,216"/>

        <!-- Odd channels (right col: 17,18,19,20) -> 1, 3, 5, 7 -->
        <polyline points="266,124 266,138 314,138"/>
        <polyline points="266,172 266,182 288,182 288,170 314,170"/>
        <polyline points="266,220 296,220 296,202 314,202"/>
        <polyline points="266,266 266,252 300,252 300,230 314,230"/>

        <!-- Select A(25), B(26), C(27), INH(28) + 10k pull-downs -->
        <polyline points="298,66 298,84 324,84 324,106"/>
        <polyline points="364,66 364,84 338,84 338,106"/>
        <polyline points="430,66 430,89 352,89 352,106"/>
        <polyline points="496,66 496,95 366,95 366,106"/>

        <!-- 10K pull-downs on A, B, C -->
        <polyline points="298,84 282,84 278,76 286,70 278,64 282,58 266,58 266,68"/>
        <line x1="259" y1="68" x2="273" y2="68"/><line x1="262" y1="71" x2="270" y2="71"/>

        <polyline points="364,84 348,84 344,76 352,70 344,64 348,58 332,58 332,68"/>
        <line x1="325" y1="68" x2="339" y2="68"/><line x1="328" y1="71" x2="336" y2="71"/>

        <polyline points="430,89 414,89 410,76 418,70 410,64 414,58 398,58 398,68"/>
        <line x1="391" y1="68" x2="405" y2="68"/><line x1="394" y1="71" x2="402" y2="71"/>

        <!-- MUX O/P (32) & IC GND -->
        <line x1="332" y1="240" x2="332" y2="266"/>
        <polyline points="322,240 322,250 306,250 306,260"/>
        <line x1="300" y1="260" x2="312" y2="260"/><line x1="302" y1="263" x2="310" y2="263"/>

        <!-- VDD (+5V) & VEE (-5V) -->
        <line x1="374" y1="142" x2="394" y2="142"/>
        <line x1="374" y1="202" x2="394" y2="202"/>

        <!-- Power supply 7805 & Zener -->
        <rect x="626" y="76" width="38" height="22" fill="#e2e8f0"/>
        <polyline points="572,74 614,74 614,87 626,87"/>
        <polyline points="664,87 682,87 682,168"/>
        <line x1="638" y1="54" x2="656" y2="54"/>
        <line x1="656" y1="54" x2="656" y2="64"/>
        <line x1="649" y1="64" x2="663" y2="64"/>
        <line x1="572" y1="128" x2="572" y2="146"/>
        <line x1="564" y1="146" x2="580" y2="146"/>
      </g>
      <g font-family="Inter, Arial, sans-serif" font-size="9" font-weight="800" fill="#111827">
        <text x="275" y="54">A</text><text x="340" y="54">B</text>
        <text x="406" y="54">C</text><text x="466" y="54">INH</text>
        <text x="320" y="117" font-size="8.5">A  B  C  D</text>
        <text x="318" y="126">0</text><text x="318" y="142">1</text>
        <text x="318" y="158">2</text><text x="318" y="174">3</text>
        <text x="318" y="190">4</text><text x="318" y="206">5</text>
        <text x="318" y="220">6</text><text x="318" y="234">7</text>
        <text x="351" y="168" text-anchor="middle" font-size="10">IC</text>
        <text x="351" y="180" text-anchor="middle" font-size="10">4051</text>
        <text x="356" y="145" font-size="8">VDD</text><text x="397" y="145" font-size="8.5">+5V</text>
        <text x="356" y="205" font-size="8">VEE</text><text x="397" y="205" font-size="8.5">-5V</text>
        <text x="342" y="236" text-anchor="middle" font-size="8.5">O/P</text>
        <text x="645" y="90" text-anchor="middle" font-size="9">7805</text>
        <text x="702" y="121" font-size="9">+5V</text>
        <text x="702" y="171" font-size="9">+5V</text>
        <text x="546" y="94" font-size="8.5">+12V</text>
        <text x="546" y="162" font-size="8.5">-12V</text>
      </g>
    `;

    // FLASH ADC schematic (74148 + comparators)
    s += `
      <g stroke="#111827" stroke-width="1.2" fill="none">
        <rect x="536" y="218" width="52" height="122" fill="#dec5ce"/>
        <!-- 7 comparator triangles -->
        ${[228, 244, 260, 276, 292, 308, 324].map((cy) =>
          `<polygon points="484,${cy - 6} 500,${cy} 484,${cy + 6}" fill="#e2e8f0"/>
           <line x1="500" y1="${cy}" x2="536" y2="${cy}"/>`
        ).join("")}
        <line x1="392" y1="298" x2="466" y2="298"/>
        <line x1="466" y1="224" x2="466" y2="330"/>
        <line x1="588" y1="242" x2="676" y2="242"/>
        <line x1="588" y1="286" x2="676" y2="286"/>
        <line x1="588" y1="330" x2="676" y2="330"/>
      </g>
      <g font-family="Inter, Arial, sans-serif" font-size="8.5" font-weight="800" fill="#111827">
        <text x="562" y="214" text-anchor="middle" font-size="9">IC74148</text>
        <text x="572" y="246">A0</text><text x="572" y="290">A1</text><text x="572" y="334">A2</text>
        <text x="412" y="324" font-size="8.5">ADC I/P</text><text x="412" y="334" font-size="8">(0 - 5V)</text>
        <text x="676" y="210" text-anchor="middle" font-size="8.5">LSB</text>
        <text x="676" y="368" text-anchor="middle" font-size="8.5">MSB</text>
      </g>
    `;

    // WEIGHTED BINARY DAC & R-2R DAC schematics
    s += `
      <g stroke="#111827" stroke-width="1.2" fill="none">
        <!-- Weighted Binary op-amps -->
        <polygon points="184,382 214,398 184,414" fill="#eef2f5"/>
        <polygon points="244,382 274,398 244,414" fill="#eef2f5"/>
        <polyline points="74,316 164,316 164,390 184,390"/>
        <line x1="74" y1="364" x2="164" y2="364"/>
        <line x1="74" y1="412" x2="164" y2="412"/>
        <line x1="74" y1="460" x2="164" y2="460"/>
        <line x1="214" y1="398" x2="244" y2="398"/>
        <polyline points="274,398 280,398 280,320"/>
        <!-- R-2R Ladder top rail + op-amp -->
        <line x1="422" y1="412" x2="650" y2="412"/>
        <line x1="422" y1="412" x2="422" y2="452"/>
        <line x1="488" y1="412" x2="488" y2="452"/>
        <line x1="554" y1="412" x2="554" y2="452"/>
        <line x1="620" y1="412" x2="620" y2="452"/>
        <polygon points="646,482 674,496 646,510" fill="#eef2f5"/>
        <polyline points="674,496 686,496 686,400 676,400"/>
      </g>
      <g font-family="Inter, Arial, sans-serif" font-size="8.5" font-weight="800" fill="#111827">
        <text x="128" y="313">10K</text><text x="128" y="361">20K</text>
        <text x="128" y="409">40K</text><text x="128" y="457">80K</text>
        <text x="422" y="494" text-anchor="middle">B1 (MSB)</text>
        <text x="488" y="494" text-anchor="middle">B2</text>
        <text x="554" y="494" text-anchor="middle">B3</text>
        <text x="620" y="494" text-anchor="middle">B4 (LSB)</text>
        <text x="455" y="407" text-anchor="middle">1K</text>
        <text x="521" y="407" text-anchor="middle">1K</text>
        <text x="587" y="407" text-anchor="middle">1K</text>
      </g>
    `;

    // Socket numbers
    s += `<g font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="800" fill="#111827" text-anchor="middle">`;
    P26_SOCKETS.forEach((pk) => {
      s += `<text x="${pk.lx}" y="${pk.ly + 3}">${pk.num}</text>`;
    });
    s += `</g></svg>`;
    return s;
  }

  /* ========================= PANEL P15 ========================= */
  const P15_SOCKETS = [
    // Hi-Lo Tags: Lo (GND) = 1..8, Hi (+5V) = 9..16
    ...[1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => ({
      id: `P15_${n}`,
      num: String(n),
      x: 42,
      y: 88 + i * 54,
      label: "LOW (GND / 0)",
      lx: 42,
      ly: 70 + i * 54,
    })),
    ...[9, 10, 11, 12, 13, 14, 15, 16].map((n, i) => ({
      id: `P15_${n}`,
      num: String(n),
      x: 92,
      y: 88 + i * 54,
      label: "HIGH (+5V / 1)",
      lx: 92,
      ly: 70 + i * 54,
    })),

    // Ext. Power Supply
    { id: "P15_57", num: "57", x: 268, y: 54, label: "EXT +5V", lx: 290, ly: 42 },
    { id: "P15_58", num: "58", x: 326, y: 54, label: "EXT GND", lx: 306, ly: 42 },

    // Half Adder / Subtractor (IC 7400 / IC 7404)
    { id: "P15_17", num: "17", x: 148, y: 126, label: "Half Adder/Sub A", lx: 148, ly: 106 },
    { id: "P15_18", num: "18", x: 148, y: 196, label: "Half Adder/Sub B", lx: 148, ly: 176 },
    { id: "P15_19", num: "19", x: 148, y: 244, label: "Mode: Add (Jumper to 20)", lx: 130, ly: 226 },
    { id: "P15_20", num: "20", x: 204, y: 262, label: "Mode Common (20->19 Add, 20->23 Sub)", lx: 226, ly: 246 },
    { id: "P15_21", num: "21", x: 264, y: 126, label: "Sum / Difference (S/D)", lx: 264, ly: 148 },
    { id: "P15_22", num: "22", x: 264, y: 196, label: "Carry / Borrow (C)", lx: 264, ly: 176 },
    { id: "P15_23", num: "23", x: 264, y: 244, label: "Mode: Sub (Jumper to 20)", lx: 282, ly: 226 },

    // Full Adder (IC 7483)
    { id: "P15_24", num: "24", x: 148, y: 344, label: "Full Adder A", lx: 148, ly: 322 },
    { id: "P15_25", num: "25", x: 148, y: 424, label: "Full Adder B", lx: 148, ly: 402 },
    { id: "P15_26", num: "26", x: 204, y: 486, label: "Full Adder Cin", lx: 228, ly: 486 },
    { id: "P15_27", num: "27", x: 264, y: 344, label: "Full Adder Sum", lx: 264, ly: 322 },
    { id: "P15_28", num: "28", x: 264, y: 424, label: "Full Adder Carry Out (Co)", lx: 264, ly: 402 },

    // Arithmetic Logic Unit (IC 74181)
    { id: "P15_29", num: "29", x: 382, y: 82, label: "ALU A0 (LSB)", lx: 382, ly: 64 },
    { id: "P15_37", num: "37", x: 432, y: 74, label: "ALU Cn (Carry-In, Active-LOW)", lx: 432, ly: 56 },
    { id: "P15_38", num: "38", x: 492, y: 74, label: "ALU M (0=Arithmetic, 1=Logic)", lx: 492, ly: 56 },
    { id: "P15_39", num: "39", x: 564, y: 82, label: "ALU G' (Generate)", lx: 564, ly: 64 },

    { id: "P15_30", num: "30", x: 342, y: 118, label: "ALU A1", lx: 322, ly: 106 },
    { id: "P15_31", num: "31", x: 386, y: 142, label: "ALU A2", lx: 366, ly: 132 },
    { id: "P15_32", num: "32", x: 342, y: 170, label: "ALU A3 (MSB)", lx: 322, ly: 158 },
    { id: "P15_33", num: "33", x: 386, y: 196, label: "ALU B0 (LSB)", lx: 366, ly: 184 },
    { id: "P15_34", num: "34", x: 342, y: 222, label: "ALU B1", lx: 322, ly: 210 },
    { id: "P15_35", num: "35", x: 386, y: 252, label: "ALU B2", lx: 366, ly: 240 },
    { id: "P15_36", num: "36", x: 342, y: 274, label: "ALU B3 (MSB)", lx: 322, ly: 262 },

    { id: "P15_43", num: "43", x: 616, y: 118, label: "ALU Cn+4 (Carry Out, Active-LOW)", lx: 640, ly: 118 },
    { id: "P15_40", num: "40", x: 572, y: 142, label: "ALU P' (Propagate)", lx: 594, ly: 142 },
    { id: "P15_44", num: "44", x: 620, y: 170, label: "ALU A=B Comparator", lx: 644, ly: 170 },
    { id: "P15_41", num: "41", x: 576, y: 198, label: "ALU F0 (LSB Out)", lx: 600, ly: 198 },
    { id: "P15_45", num: "45", x: 624, y: 224, label: "ALU F1 Out", lx: 648, ly: 224 },
    { id: "P15_42", num: "42", x: 580, y: 252, label: "ALU F2 Out", lx: 604, ly: 252 },
    { id: "P15_46", num: "46", x: 628, y: 274, label: "ALU F3 (MSB Out)", lx: 652, ly: 274 },

    { id: "P15_47", num: "47", x: 394, y: 306, label: "ALU S3 (MSB Select)", lx: 372, ly: 312 },
    { id: "P15_48", num: "48", x: 444, y: 306, label: "ALU S2 Select", lx: 466, ly: 312 },
    { id: "P15_49", num: "49", x: 498, y: 306, label: "ALU S1 Select", lx: 520, ly: 312 },
    { id: "P15_50", num: "50", x: 552, y: 306, label: "ALU S0 (LSB Select)", lx: 576, ly: 312 },

    // Lamp Driver (IC 7404 — 6 LEDs L1..L6)
    { id: "P15_51", num: "51", x: 344, y: 354, label: "Lamp Driver I1 (L1)", lx: 322, ly: 354 },
    { id: "P15_52", num: "52", x: 404, y: 382, label: "Lamp Driver I2 (L2)", lx: 382, ly: 382 },
    { id: "P15_53", num: "53", x: 344, y: 412, label: "Lamp Driver I3 (L3)", lx: 322, ly: 412 },
    { id: "P15_54", num: "54", x: 404, y: 440, label: "Lamp Driver I4 (L4)", lx: 382, ly: 440 },
    { id: "P15_55", num: "55", x: 344, y: 468, label: "Lamp Driver I5 (L5)", lx: 322, ly: 468 },
    { id: "P15_56", num: "56", x: 404, y: 494, label: "Lamp Driver I6 (L6)", lx: 382, ly: 494 },
  ];

  const P15_LEDS = [
    { id: "P15_L1", label: "L1", x: 562, y: 374 },
    { id: "P15_L2", label: "L2", x: 614, y: 392 },
    { id: "P15_L3", label: "L3", x: 562, y: 410 },
    { id: "P15_L4", label: "L4", x: 614, y: 428 },
    { id: "P15_L5", label: "L5", x: 562, y: 446 },
    { id: "P15_L6", label: "L6", x: 614, y: 466 },
  ];

  function buildP15Svg() {
    let s = `<svg class="panel-svg" viewBox="0 0 720 540" xmlns="http://www.w3.org/2000/svg">`;
    // Background color zones matching Panel P15 photo
    s += `
      <rect x="0" y="0" width="124" height="512" fill="#9ec0d9"/>
      <rect x="124" y="0" width="170" height="292" fill="#d3d6d2"/>
      <rect x="234" y="0" width="118" height="84" fill="#d3b2cb"/>
      <rect x="124" y="292" width="170" height="220" fill="#d3b2cb"/>
      <rect x="352" y="0" width="368" height="328" fill="#82b886"/>
      <rect x="294" y="84" width="58" height="244" fill="#82b886"/>
      <rect x="294" y="328" width="426" height="184" fill="#9ec0d9"/>
      <rect x="0" y="512" width="720" height="28" fill="#9ec0d9"/>
    `;

    // Section borders
    s += `
      <g stroke="#1f2937" stroke-width="1.3" fill="none">
        <line x1="124" y1="0" x2="124" y2="512"/>
        <line x1="234" y1="0" x2="234" y2="84"/>
        <line x1="234" y1="84" x2="352" y2="84"/>
        <line x1="352" y1="0" x2="352" y2="84"/>
        <line x1="294" y1="84" x2="294" y2="512"/>
        <line x1="124" y1="292" x2="294" y2="292"/>
        <line x1="294" y1="328" x2="720" y2="328"/>
        <line x1="0" y1="512" x2="720" y2="512"/>
      </g>
    `;

    // Titles
    s += `
      <g font-family="Inter, Arial, sans-serif" font-weight="800" fill="#111827" text-anchor="middle">
        <text x="67" y="24" font-size="11">Hi-Lo Tags</text>
        <text x="42" y="50" font-size="10">Lo</text>
        <text x="92" y="50" font-size="10">Hi</text>
        <text x="178" y="64" font-size="11">Half Adder/</text>
        <text x="178" y="77" font-size="11">Subtractor</text>
        <text x="293" y="18" font-size="10" fill="#7c1d3d">Ext.</text>
        <text x="293" y="30" font-size="10" fill="#7c1d3d">Power Supply</text>
        <text x="206" y="310" font-size="11">Full Adder</text>
        <text x="492" y="24" font-size="12">Arithmetic Logic Unit (ALU)</text>
        <text x="588" y="352" font-size="11">Lamp Driver</text>
        <text x="360" y="530" font-size="12" fill="#0f2f5c" letter-spacing="0.4">HALF/FULL ADDER, SUBTRACTOR, ALU EXPERIMENT PANEL / P15</text>
      </g>
    `;

    // Hi-Lo Tag vertical rails + Power Supply
    s += `
      <g stroke="#111827" stroke-width="1.3" fill="none">
        <line x1="42" y1="88" x2="42" y2="466"/>
        <line x1="92" y1="88" x2="92" y2="466"/>
        <line x1="326" y1="54" x2="326" y2="73"/>
        <line x1="318" y1="73" x2="334" y2="73"/>
        <line x1="321" y1="76" x2="331" y2="76"/>
      </g>
      <text x="268" y="76" font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="800" fill="#111827" text-anchor="middle">+5V</text>
    `;

    // Half Adder / Subtractor IC Box + red dashed arrows (20->19 Add, 20->23 Sub)
    s += `
      <g stroke="#111827" stroke-width="1.3" fill="none">
        <rect x="174" y="106" width="66" height="122" fill="#dfe2de"/>
        <line x1="148" y1="126" x2="174" y2="126"/>
        <line x1="148" y1="196" x2="174" y2="196"/>
        <line x1="240" y1="126" x2="264" y2="126"/>
        <line x1="240" y1="196" x2="264" y2="196"/>
        <polyline points="148,244 148,216 174,216"/>
        <line x1="204" y1="228" x2="204" y2="262"/>
        <polyline points="264,244 264,216 240,216"/>
      </g>
      <g stroke="#b91c1c" stroke-width="1.4" stroke-dasharray="3 2" fill="none">
        <line x1="194" y1="262" x2="162" y2="250"/>
        <line x1="214" y1="262" x2="248" y2="250"/>
      </g>
      <g font-family="Inter, Arial, sans-serif" font-size="9" font-weight="800" fill="#111827">
        <text x="179" y="130">A</text><text x="179" y="200">B</text>
        <text x="216" y="130">S/D</text><text x="226" y="200">C</text>
        <text x="179" y="220" font-size="8.5">Add</text><text x="215" y="220" font-size="8.5">Sub</text>
        <text x="207" y="160" text-anchor="middle" font-size="9.5">IC 7400</text>
        <text x="207" y="173" text-anchor="middle" font-size="9.5">IC 7404</text>
      </g>
    `;

    // Full Adder IC 7483
    s += `
      <g stroke="#111827" stroke-width="1.3" fill="none">
        <rect x="174" y="324" width="66" height="132" fill="#dfc4d8"/>
        <line x1="148" y1="344" x2="174" y2="344"/>
        <line x1="148" y1="424" x2="174" y2="424"/>
        <line x1="204" y1="456" x2="204" y2="486"/>
        <line x1="240" y1="344" x2="264" y2="344"/>
        <line x1="240" y1="424" x2="264" y2="424"/>
      </g>
      <g font-family="Inter, Arial, sans-serif" font-size="9" font-weight="800" fill="#111827">
        <text x="179" y="348">A</text><text x="179" y="428">B</text>
        <text x="206" y="448" text-anchor="middle">Cin</text>
        <text x="214" y="348">Sum</text><text x="221" y="428">Co</text>
        <text x="207" y="392" text-anchor="middle" font-size="10">IC 7483</text>
      </g>
    `;

    // ALU IC 74181 Box & Pin Wires
    s += `
      <g stroke="#111827" stroke-width="1.25" fill="none">
        <rect x="412" y="96" width="128" height="186" fill="#95c899"/>
        <!-- Top pins 29(A0), 37(Cn), 38(M), 39(G') -->
        <polyline points="382,82 382,108 412,108"/>
        <line x1="432" y1="74" x2="432" y2="96"/>
        <line x1="492" y1="74" x2="492" y2="96"/>
        <polyline points="564,82 548,82 548,108 540,108"/>
        <!-- Left pins A1..B3 -->
        <line x1="342" y1="118" x2="412" y2="118"/>
        <line x1="386" y1="142" x2="412" y2="142"/>
        <line x1="342" y1="170" x2="412" y2="170"/>
        <line x1="386" y1="196" x2="412" y2="196"/>
        <line x1="342" y1="222" x2="412" y2="222"/>
        <polyline points="386,252 386,240 412,240"/>
        <polyline points="342,274 402,274 402,258 412,258"/>
        <!-- Right pins Cn+4, P', A=B, F0..F3 -->
        <line x1="540" y1="118" x2="616" y2="118"/>
        <line x1="540" y1="142" x2="572" y2="142"/>
        <line x1="540" y1="170" x2="620" y2="170"/>
        <line x1="540" y1="198" x2="576" y2="198"/>
        <line x1="540" y1="224" x2="624" y2="224"/>
        <polyline points="540,242 580,242 580,252"/>
        <polyline points="540,260 554,260 554,274 628,274"/>
        <!-- Bottom select pins S3, S2, S1, S0 -->
        <polyline points="394,306 394,292 426,292 426,282"/>
        <line x1="444" y1="306" x2="444" y2="282"/>
        <line x1="498" y1="306" x2="498" y2="282"/>
        <polyline points="552,306 552,292 522,292 522,282"/>
      </g>
      <g font-family="Inter, Arial, sans-serif" font-size="8.5" font-weight="800" fill="#111827">
        <text x="416" y="111">A0</text><text x="430" y="109">Cn</text>
        <text x="488" y="109">M</text><text x="524" y="111">G'</text>
        <text x="416" y="124">A1</text><text x="416" y="145">A2</text><text x="416" y="173">A3</text>
        <text x="416" y="199">B0</text><text x="416" y="225">B1</text>
        <text x="416" y="243">B2</text><text x="416" y="261">B3</text>
        <text x="512" y="124">Cn+4</text><text x="526" y="145">P'</text>
        <text x="515" y="173">A=B</text>
        <text x="524" y="201">F0</text><text x="524" y="227">F1</text>
        <text x="524" y="245">F2</text><text x="524" y="263">F3</text>
        <text x="421" y="278">S3</text><text x="439" y="278">S2</text>
        <text x="492" y="278">S1</text><text x="516" y="278">S0</text>
        <text x="476" y="190" text-anchor="middle" font-size="10.5">IC 74181</text>
      </g>
    `;

    // Lamp Driver IC 7404 (6 LEDs L1..L6)
    s += `
      <g stroke="#111827" stroke-width="1.25" fill="none">
        <rect x="444" y="340" width="84" height="162" fill="#b4d0e4"/>
        <line x1="344" y1="354" x2="444" y2="354"/>
        <line x1="404" y1="382" x2="444" y2="382"/>
        <line x1="344" y1="412" x2="444" y2="412"/>
        <line x1="404" y1="440" x2="444" y2="440"/>
        <line x1="344" y1="468" x2="444" y2="468"/>
        <line x1="404" y1="494" x2="444" y2="494"/>
        <line x1="528" y1="374" x2="550" y2="374"/>
        <line x1="528" y1="392" x2="602" y2="392"/>
        <line x1="528" y1="410" x2="550" y2="410"/>
        <line x1="528" y1="428" x2="602" y2="428"/>
        <line x1="528" y1="446" x2="550" y2="446"/>
        <line x1="528" y1="466" x2="602" y2="466"/>
      </g>
      <g font-family="Inter, Arial, sans-serif" font-size="8.5" font-weight="800" fill="#111827">
        <text x="449" y="357">I1</text><text x="449" y="385">I2</text>
        <text x="449" y="415">I3</text><text x="449" y="443">I4</text>
        <text x="449" y="471">I5</text><text x="449" y="497">I6</text>
        <text x="513" y="377">L1</text><text x="513" y="395">L2</text>
        <text x="513" y="413">L3</text><text x="513" y="431">L4</text>
        <text x="513" y="449">L5</text><text x="513" y="469">L6</text>
        <text x="486" y="424" text-anchor="middle" font-size="10">IC 7404</text>
      </g>
    `;

    // Socket numbers
    s += `<g font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="800" fill="#111827" text-anchor="middle">`;
    P15_SOCKETS.forEach((pk) => {
      s += `<text x="${pk.lx}" y="${pk.ly + 3}">${pk.num}</text>`;
    });
    s += `</g></svg>`;
    return s;
  }

  /* ========================= PANEL DIT1 (DIGITAL IC TRAINER I) ========================= */
  // Helper to lay out a standard 14-pin or 16-pin DIP IC with alternating inner/outer sockets
  function buildDit1Definition() {
    const sockets = [];
    const ics = [
      // Column 1 (cx = 122)
      {
        name: "7400",
        sub: "Quad NAND",
        cx: 122,
        topY: 32,
        pinStep: 19,
        left: [
          { pin: 1, lbl: "A1", num: "12", outer: false },
          { pin: 2, lbl: "B1", num: "1", outer: true },
          { pin: 3, lbl: "Y1", num: "13", outer: false },
          { pin: 4, lbl: "A2", num: "2", outer: true },
          { pin: 5, lbl: "B2", num: "14", outer: false },
          { pin: 6, lbl: "Y2", num: "3", outer: true },
          { pin: 7, lbl: "G", num: "15", outer: false },
        ],
        right: [
          { pin: 14, lbl: "V+", num: "24", outer: false },
          { pin: 13, lbl: "B4", num: "36", outer: true },
          { pin: 12, lbl: "A4", num: "25", outer: false },
          { pin: 11, lbl: "Y4", num: "37", outer: true },
          { pin: 10, lbl: "B3", num: "26", outer: false },
          { pin: 9, lbl: "A3", num: "38", outer: true },
          { pin: 8, lbl: "Y3", num: "27", outer: false },
        ],
      },
      {
        name: "7432",
        sub: "Quad OR",
        cx: 122,
        topY: 184,
        pinStep: 19,
        left: [
          { pin: 1, lbl: "A1", num: "16", outer: false },
          { pin: 2, lbl: "B1", num: "5", outer: true },
          { pin: 3, lbl: "Y1", num: "17", outer: false },
          { pin: 4, lbl: "A2", num: "6", outer: true },
          { pin: 5, lbl: "B2", num: "18", outer: false },
          { pin: 6, lbl: "Y2", num: "7", outer: true },
          { pin: 7, lbl: "G", num: "19", outer: false },
        ],
        right: [
          { pin: 14, lbl: "V+", num: "28", outer: false },
          { pin: 13, lbl: "B4", num: "40", outer: true },
          { pin: 12, lbl: "A4", num: "29", outer: false },
          { pin: 11, lbl: "Y4", num: "41", outer: true },
          { pin: 10, lbl: "B3", num: "30", outer: false },
          { pin: 9, lbl: "A3", num: "42", outer: true },
          { pin: 8, lbl: "Y3", num: "31", outer: false },
        ],
      },
      {
        name: "7476 (L)",
        sub: "Dual JK FF",
        cx: 122,
        topY: 342,
        pinStep: 19,
        left: [
          { pin: 1, lbl: "1CK", num: "8", outer: true },
          { pin: 2, lbl: "1PR", num: "20", outer: false },
          { pin: 3, lbl: "1CR", num: "9", outer: true },
          { pin: 4, lbl: "1J", num: "21", outer: false },
          { pin: 5, lbl: "V+", num: "10", outer: true },
          { pin: 6, lbl: "2CK", num: "22", outer: false },
          { pin: 7, lbl: "2PR", num: "11", outer: true },
          { pin: 8, lbl: "2CR", num: "23", outer: false },
        ],
        right: [
          { pin: 16, lbl: "1K", num: "43", outer: true },
          { pin: 15, lbl: "Q1", num: "32", outer: false },
          { pin: 14, lbl: "1/Q", num: "44", outer: true },
          { pin: 13, lbl: "G", num: "33", outer: false },
          { pin: 12, lbl: "K2", num: "45", outer: true },
          { pin: 11, lbl: "Q2", num: "34", outer: false },
          { pin: 10, lbl: "2/Q", num: "46", outer: true },
          { pin: 9, lbl: "2J", num: "35", outer: false },
        ],
      },

      // Column 2 (cx = 360)
      {
        name: "7404",
        sub: "Hex NOT",
        cx: 360,
        topY: 32,
        pinStep: 19,
        left: [
          { pin: 1, lbl: "A1", num: "58", outer: false },
          { pin: 2, lbl: "Y1", num: "47", outer: true },
          { pin: 3, lbl: "A2", num: "59", outer: false },
          { pin: 4, lbl: "Y2", num: "48", outer: true },
          { pin: 5, lbl: "A3", num: "60", outer: false },
          { pin: 6, lbl: "Y3", num: "49", outer: true },
          { pin: 7, lbl: "G", num: "61", outer: false },
        ],
        right: [
          { pin: 14, lbl: "V+", num: "69", outer: false },
          { pin: 13, lbl: "A6", num: "80", outer: true },
          { pin: 12, lbl: "Y6", num: "70", outer: false },
          { pin: 11, lbl: "A5", num: "81", outer: true },
          { pin: 10, lbl: "Y5", num: "71", outer: false },
          { pin: 9, lbl: "A4", num: "82", outer: true },
          { pin: 8, lbl: "Y4", num: "72", outer: false },
        ],
      },
      {
        name: "7495",
        sub: "4-Bit SR",
        cx: 360,
        topY: 184,
        pinStep: 19,
        left: [
          { pin: 1, lbl: "Ser", num: "50", outer: true },
          { pin: 2, lbl: "A", num: "39", outer: false },
          { pin: 3, lbl: "B", num: "62", outer: true },
          { pin: 4, lbl: "C", num: "51", outer: false },
          { pin: 5, lbl: "D", num: "63", outer: true },
          { pin: 6, lbl: "Mod", num: "52", outer: false },
          { pin: 7, lbl: "G", num: "64", outer: true },
        ],
        right: [
          { pin: 14, lbl: "V+", num: "83", outer: true },
          { pin: 13, lbl: "Qa", num: "94", outer: false },
          { pin: 12, lbl: "Qb", num: "73", outer: true },
          { pin: 11, lbl: "Qc", num: "84", outer: false },
          { pin: 10, lbl: "Qd", num: "74", outer: true },
          { pin: 9, lbl: "Ck1", num: "85", outer: false },
          { pin: 8, lbl: "Ck2", num: "75", outer: true },
        ],
      },
      {
        name: "7490",
        sub: "Decade Cnt",
        cx: 360,
        topY: 350,
        pinStep: 19,
        left: [
          { pin: 1, lbl: "CKB", num: "54", outer: true },
          { pin: 2, lbl: "R01", num: "66", outer: false },
          { pin: 3, lbl: "R02", num: "55", outer: true },
          { pin: 4, lbl: "NC", num: "67", outer: false },
          { pin: 5, lbl: "V+", num: "56", outer: true },
          { pin: 6, lbl: "R91", num: "68", outer: false },
          { pin: 7, lbl: "R92", num: "57", outer: true },
        ],
        right: [
          { pin: 14, lbl: "CKA", num: "87", outer: true },
          { pin: 13, lbl: "NC", num: "77", outer: false },
          { pin: 12, lbl: "Qa", num: "88", outer: true },
          { pin: 11, lbl: "Qd", num: "78", outer: false },
          { pin: 10, lbl: "G", num: "89", outer: true },
          { pin: 9, lbl: "Qb", num: "79", outer: false },
          { pin: 8, lbl: "Qc", num: "90", outer: true },
        ],
      },

      // Column 3 (cx = 598)
      {
        name: "7408",
        sub: "Quad AND",
        cx: 598,
        topY: 32,
        pinStep: 19,
        left: [
          { pin: 1, lbl: "B1", num: "102", outer: false },
          { pin: 2, lbl: "A1", num: "91", outer: true },
          { pin: 3, lbl: "Y1", num: "103", outer: false },
          { pin: 4, lbl: "B2", num: "92", outer: true },
          { pin: 5, lbl: "A2", num: "104", outer: false },
          { pin: 6, lbl: "Y2", num: "93", outer: true },
          { pin: 7, lbl: "G", num: "105", outer: false },
        ],
        right: [
          { pin: 14, lbl: "V+", num: "114", outer: false },
          { pin: 13, lbl: "B4", num: "126", outer: true },
          { pin: 12, lbl: "A4", num: "115", outer: false },
          { pin: 11, lbl: "Y4", num: "127", outer: true },
          { pin: 10, lbl: "B3", num: "116", outer: false },
          { pin: 9, lbl: "A3", num: "128", outer: true },
          { pin: 8, lbl: "Y3", num: "117", outer: false },
        ],
      },
      {
        name: "7486",
        sub: "Quad XOR",
        cx: 598,
        topY: 184,
        pinStep: 19,
        left: [
          { pin: 1, lbl: "B1", num: "106", outer: false },
          { pin: 2, lbl: "A1", num: "95", outer: true },
          { pin: 3, lbl: "Y1", num: "107", outer: false },
          { pin: 4, lbl: "B2", num: "96", outer: true },
          { pin: 5, lbl: "A2", num: "108", outer: false },
          { pin: 6, lbl: "Y2", num: "97", outer: true },
          { pin: 7, lbl: "G", num: "109", outer: false },
        ],
        right: [
          { pin: 14, lbl: "V+", num: "118", outer: false },
          { pin: 13, lbl: "B4", num: "130", outer: true },
          { pin: 12, lbl: "A4", num: "119", outer: false },
          { pin: 11, lbl: "Y4", num: "131", outer: true },
          { pin: 10, lbl: "B3", num: "120", outer: false },
          { pin: 9, lbl: "A3", num: "132", outer: true },
          { pin: 8, lbl: "Y3", num: "121", outer: false },
        ],
      },
      {
        name: "7476 (R)",
        sub: "Dual JK FF",
        cx: 598,
        topY: 342,
        pinStep: 19,
        left: [
          { pin: 1, lbl: "1CK", num: "98", outer: true },
          { pin: 2, lbl: "1PR", num: "110", outer: false },
          { pin: 3, lbl: "1CR", num: "99", outer: true },
          { pin: 4, lbl: "1J", num: "111", outer: false },
          { pin: 5, lbl: "V+", num: "100", outer: true },
          { pin: 6, lbl: "2CK", num: "112", outer: false },
          { pin: 7, lbl: "2PR", num: "101", outer: true },
          { pin: 8, lbl: "2CR", num: "113", outer: false },
        ],
        right: [
          { pin: 16, lbl: "1K", num: "133", outer: true },
          { pin: 15, lbl: "Q1", num: "122", outer: false },
          { pin: 14, lbl: "1/Q", num: "134", outer: true },
          { pin: 13, lbl: "G", num: "123", outer: false },
          { pin: 12, lbl: "K2", num: "135", outer: true },
          { pin: 11, lbl: "Q2", num: "124", outer: false },
          { pin: 10, lbl: "2/Q", num: "136", outer: true },
          { pin: 9, lbl: "2J", num: "125", outer: false },
        ],
      },
    ];

    const halfW = 34;
    const innerDx = 54;
    const outerDx = 88;

    for (const ic of ics) {
      ic.left.forEach((p, idx) => {
        const y = ic.topY + idx * ic.pinStep;
        const x = ic.cx - (p.outer ? outerDx : innerDx);
        sockets.push({
          id: `DIT1_${p.num}`,
          num: p.num,
          x,
          y,
          label: `${ic.name} Pin ${p.pin} (${p.lbl})`,
          lx: x - 14,
          ly: y - 5,
          icX: ic.cx - halfW,
          icY: y,
        });
      });
      ic.right.forEach((p, idx) => {
        const y = ic.topY + idx * ic.pinStep;
        const x = ic.cx + (p.outer ? outerDx : innerDx);
        sockets.push({
          id: `DIT1_${p.num}`,
          num: p.num,
          x,
          y,
          label: `${ic.name} Pin ${p.pin} (${p.lbl})`,
          lx: x + 15,
          ly: y - 5,
          icX: ic.cx + halfW,
          icY: y,
        });
      });
    }

    function buildDit1Svg() {
      const cardThemes = {
        "7400":     { bg: "#d9e7f4", border: "#93b5d6", title: "#1e3a5f" },
        "7432":     { bg: "#e4e7f7", border: "#a5b0dc", title: "#2e2a63" },
        "7476 (L)": { bg: "#d9eff2", border: "#8fc4cc", title: "#15434d" },
        "7404":     { bg: "#d8ecd9", border: "#91c294", title: "#1b4d21" },
        "7495":     { bg: "#f4edd6", border: "#d4c28a", title: "#5c4312" },
        "7490":     { bg: "#e0eed9", border: "#9ec48e", title: "#234a1c" },
        "7408":     { bg: "#d9e7f4", border: "#93b5d6", title: "#1e3a5f" },
        "7486":     { bg: "#f1dce2", border: "#cfa0ad", title: "#631e33" },
        "7476 (R)": { bg: "#d9eff2", border: "#8fc4cc", title: "#15434d" },
      };

      let s = `<svg class="panel-svg" viewBox="0 0 720 540" xmlns="http://www.w3.org/2000/svg">`;
      s += `<rect x="0" y="0" width="720" height="540" fill="#f1efe9"/>`;

      // Color-coded IC cards (matches reference clarity + real physical 3x3 DIT-I layout!)
      for (const ic of ics) {
        const theme = cardThemes[ic.name] || { bg: "#e2e8f0", border: "#94a3b8", title: "#0f172a" };
        const rows = ic.left.length;
        const cardTop = ic.topY - 24;
        const cardH = (rows - 1) * ic.pinStep + 38;
        const cardX = ic.cx - 112;
        const cardW = 224;
        s += `<rect x="${cardX}" y="${cardTop}" width="${cardW}" height="${cardH}" rx="6" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1.4"/>`;
      }

      // Traces from each socket to its IC pin
      s += `<g stroke="#334155" stroke-width="1.2" fill="none">`;
      for (const sk of sockets) {
        s += `<line x1="${sk.x}" y1="${sk.y}" x2="${sk.icX}" y2="${sk.icY}"/>`;
      }
      s += `</g>`;

      // IC bodies + pin labels
      for (const ic of ics) {
        const theme = cardThemes[ic.name] || { title: "#0f172a" };
        const rows = ic.left.length;
        const boxTop = ic.topY - 10;
        const boxH = (rows - 1) * ic.pinStep + 20;
        const boxX = ic.cx - halfW;
        s += `<rect x="${boxX}" y="${boxTop}" width="${halfW * 2}" height="${boxH}" rx="3" fill="#ffffff" stroke="#334155" stroke-width="1.4"/>`;
        // DIP notch at top center
        s += `<path d="M ${ic.cx - 6} ${boxTop} A 6 6 0 0 0 ${ic.cx + 6} ${boxTop}" fill="#e2e8f0" stroke="#334155" stroke-width="1.1"/>`;
        s += `<text x="${ic.cx}" y="${boxTop - 4}" font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="800" fill="${theme.title}" text-anchor="middle">IC ${ic.name} (${ic.sub})</text>`;

        s += `<g font-family="Inter, Arial, sans-serif" font-size="7.6" font-weight="800" fill="#1e293b">`;
        ic.left.forEach((p, idx) => {
          const y = ic.topY + idx * ic.pinStep + 3;
          s += `<text x="${boxX + 3}" y="${y}">${p.lbl}</text>`;
        });
        ic.right.forEach((p, idx) => {
          const y = ic.topY + idx * ic.pinStep + 3;
          s += `<text x="${boxX + halfW * 2 - 3}" y="${y}" text-anchor="end">${p.lbl}</text>`;
        });
        s += `</g>`;
      }

      // Socket numbers (crisp pill/label next to every socket)
      s += `<g font-family="Inter, Arial, sans-serif" font-size="8" font-weight="800" fill="#0f172a" text-anchor="middle">`;
      for (const sk of sockets) {
        s += `<text x="${sk.lx}" y="${sk.ly + 2}">${sk.num}</text>`;
      }
      s += `</g>`;

      // Footer title strip
      s += `
        <rect x="0" y="514" width="720" height="26" fill="#e2e8f0"/>
        <line x1="0" y1="514" x2="720" y2="514" stroke="#94a3b8" stroke-width="1.2"/>
        <text x="530" y="531" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="800" fill="#0f3a5c" text-anchor="middle" letter-spacing="0.5">DIGITAL IC TRAINER I (DIT I) &bull; 9 TTL ICs</text>
        <text x="180" y="531" font-family="Inter, Arial, sans-serif" font-size="9.2" font-weight="700" fill="#475569" text-anchor="middle">Wire outputs to Left DIO-I Indicators (L1–L10) or Right 7-Seg</text>
      `;
      s += `</svg>`;
      return s;
    }

    return {
      id: "DIT1",
      name: "Digital IC Trainer I (DIT I) — 9-IC Logic Board",
      compactSockets: true,
      sockets,
      leds: [],
      pots: [],
      r2rSwitches: [],
      buildSvg: buildDit1Svg,
    };
  }

  const DIT1_PANEL = buildDit1Definition();

  return {
    P13: {
      id: "P13",
      name: "Panel P13 — Flip Flops, Counter & Shift Register",
      sockets: P13_SOCKETS,
      leds: P13_LEDS,
      pots: [],
      r2rSwitches: [],
      buildSvg: buildP13Svg,
    },
    P15: {
      id: "P15",
      name: "Panel P15 — Half/Full Adder, Subtractor & ALU (74181)",
      sockets: P15_SOCKETS,
      leds: P15_LEDS,
      pots: [],
      r2rSwitches: [],
      buildSvg: buildP15Svg,
    },
    P26: {
      id: "P26",
      name: "Panel P26 — Analog MUX, DEMUX, ADC & DAC",
      sockets: P26_SOCKETS,
      leds: P26_LEDS,
      pots: P26_POTS,
      r2rSwitches: P26_R2R_SWITCHES,
      buildSvg: buildP26Svg,
    },
    DIT1: DIT1_PANEL,
  };
})();
