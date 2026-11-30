# Virtual Digital & Analog Electronics Lab Trainer (Panel P13, P15, P26 & DIT-I)

An interactive browser-based virtual lab trainer replicating **Panel P13** (*Flip-Flops, Counter, Shift Register*), **Panel P15** (*Half/Full Adder, Subtractor & IC 74181 ALU*), **Panel P26** (*Analog MUX, DEMUX, ADC & DAC*), and **Digital IC Trainer I (DIT-I)** (*9-IC TTL Logic Board*) along with the trainer rack switches, logic indicators (`L1–L4`), manual clock pulser, BCD-to-7-Segment display, DPM voltmeter, and mini-CRO.

## Features
- **Digital IC Trainer I (DIT-I — 9 TTL ICs):**
  - `IC 7400` (Quad NAND), `IC 7432` (Quad OR), `IC 7404` (Hex NOT), `IC 7408` (Quad AND), `IC 7486` (Quad XOR), two `IC 7476` Dual JK Flip-Flops, `IC 7495` 4-Bit Shift Register, and `IC 7490` Decade/BCD Counter
  - Guided **Binary-to-Gray**, **Gray-to-Binary**, **Basic Logic Gates**, and **7490 Decade Counter** experiments
- **Panel P13 (Digital Sequential Logic):**
  - Dual `7476` JK Flip-Flops with authentic PCB pre-wiring (`FF2 → FF3 → FF4`) for **4-Bit Johnson Counter (MOD-8)**, **4-Bit Ring Counter (MOD-4)**, **JK Flip-Flop**, and **T Flip-Flop**
  - `7400` Quad NAND for **SR Latch**, **Clocked SR Flip-Flop**, and MOD-10 reset decoding
  - `7474` Positive-Edge **D Flip-Flop**
  - `7493` **4-Bit Binary / BCD (MOD-10) Counter**
  - `7495` **4-Bit Shift Register**
  - `7404` Active-HIGH **LED Driver** (`LED1–LED4`) + spare inverter (`63 → 64`)
- **Panel P15 (Combinational Logic & 4-Bit ALU):**
  - **Half Adder / Half Subtractor** (`IC 7400 / IC 7404`) with authentic `20 → 19` (Add) and `20 → 23` (Sub) mode jumper
  - **Full Adder** (`IC 7483`)
  - **4-Bit Arithmetic Logic Unit** (`IC 74181`) supporting all 16 Logic (`M=1`) and 16 Arithmetic (`M=0`) functions
  - **6-LED Lamp Driver** (`IC 7404`, `L1–L6`) and 16 `Hi-Lo Tags` (`1–8` Low, `9–16` High)
- **Panel P26 (Analog / Mixed-Signal):**
  - Bidirectional `IC 4051` **8:1 Analog MUX & 1:8 DEMUX**
  - 4 interactive rotary potentiometers (`P1–P4`, `-5V` to `+5V`)
  - **3-Bit Flash ADC** (`IC 74148` + comparators)
  - **4-Bit Weighted Binary DAC** & **4-Bit R-2R Ladder DAC**
- **Interactive Practice Mode:** Click-to-wire stackable patch cords, short-circuit detection, live **Check My Wiring** validator, **Auto-Wire** reference circuits, and live-highlighted truth tables.

## Run Locally
Simply open `index.html` in any modern browser (Chrome, Edge, Firefox) — no build step or server required.
