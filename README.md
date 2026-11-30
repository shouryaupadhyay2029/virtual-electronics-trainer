# Virtual Digital & Analog Electronics Lab Trainer (Panel P13 & P26)

An interactive browser-based virtual lab trainer replicating **Panel P13** (*Flip-Flops, Counter, Shift Register*) and **Panel P26** (*Analog MUX, DEMUX, ADC & DAC*) along with the trainer rack switches, manual clock pulser, BCD-to-7-Segment display, DPM voltmeter, and mini-CRO.

## Features
- **Panel P13 (Digital Logic):**
  - Dual `7476` JK Flip-Flops with authentic PCB pre-wiring (`FF2 → FF3 → FF4`) for **4-Bit Johnson Counter (MOD-8)**, **4-Bit Ring Counter (MOD-4)**, **JK Flip-Flop**, and **T Flip-Flop**
  - `7400` Quad NAND for **SR Latch**, **Clocked SR Flip-Flop**, and MOD-10 reset decoding
  - `7474` Positive-Edge **D Flip-Flop**
  - `7493` **4-Bit Binary / BCD (MOD-10) Counter**
  - `7495` **4-Bit Shift Register**
  - `7404` Active-HIGH **LED Driver** (`LED1–LED4`) + spare inverter (`63 → 64`)
- **Panel P26 (Analog / Mixed-Signal):**
  - Bidirectional `IC 4051` **8:1 Analog MUX & 1:8 DEMUX**
  - 4 interactive rotary potentiometers (`P1–P4`, `-5V` to `+5V`)
  - **3-Bit Flash ADC** (`IC 74148` + comparators)
  - **4-Bit Weighted Binary DAC** & **4-Bit R-2R Ladder DAC**
- **Interactive Practice Mode:** Click-to-wire stackable patch cords, short-circuit detection, live **Check My Wiring** validator, **Auto-Wire** reference circuits, and live-highlighted truth tables.

## Run Locally
Simply open `index.html` in any modern browser (Chrome, Edge, Firefox) — no build step or server required.
