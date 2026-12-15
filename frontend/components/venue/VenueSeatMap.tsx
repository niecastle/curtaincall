"use client";

type HallKey = "hall1" | "hall2";

function Seat({ num }: { num: number }) {
  return (
    <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-slate-300 text-[9px] text-slate-700">
      {num}
    </span>
  );
}

function WheelchairSeat({ num }: { num: number }) {
  return (
    <span className="flex h-6 w-6 items-center justify-center rounded-sm border border-blue-300 bg-blue-200 text-[9px] text-blue-800">
      {num}
    </span>
  );
}

function Gate({ label }: { label: string }) {
  return (
    <span className="rounded border border-slate-400 bg-white px-3 py-1 text-xs font-bold">
      {label}
    </span>
  );
}

// ---------- 1관 ----------
const HALL1_1F = [
  { letter: "A", left: 10, right: 10 },
  { letter: "B", left: 10, right: 10 },
  { letter: "C", left: 10, right: 10 },
  { letter: "D", left: 10, right: 10 },
  { letter: "E", left: 10, right: 10 },
  { letter: "F", left: 10, right: 10 },
  { letter: "G", left: 9, right: 9 },
  { letter: "H", left: 9, right: 9 },
  { letter: "I", left: 9, right: 9, wheel: true },
  { letter: "J", left: 7, right: 7 },
];

const HALL1_2F = [
  { letter: "K", seats: 22 },
  { letter: "L", seats: 22 },
  { letter: "M", seats: 22 },
];


function Hall1SeatRow({ letter, left, right, wheel }: { letter: string; left: number; right: number; wheel?: boolean }) {
  const leftNums = Array.from({ length: left }, (_, i) => i + 1);
  const rightNums = Array.from({ length: right }, (_, i) => left + i + 1);
  return (
    <div className="flex w-full items-center gap-1">
      <span className="w-6 shrink-0 text-center text-xs font-bold">{letter}</span>
      <span className="flex flex-1 items-center justify-center gap-1">
        <span className="flex gap-1">
          {leftNums.map((n) =>
            wheel && n <= 2 ? <WheelchairSeat key={n} num={n} /> : <Seat key={n} num={n} />
          )}
        </span>
        <span className="w-3" />
        <span className="flex gap-1">
          {rightNums.map((n) =>
            wheel && n > left + right - 2 ? <WheelchairSeat key={n} num={n} /> : <Seat key={n} num={n} />
          )}
        </span>
      </span>
      <span className="w-6 shrink-0 text-center text-xs font-bold">{letter}</span>
    </div>
  );
}


function Hall1FloorRow({ letter, seats }: { letter: string; seats: number }) {
  return (
    <div className="flex w-full items-center gap-1">
      <span className="w-6 shrink-0 text-center text-xs font-bold">{letter}</span>
      <span className="flex flex-1 justify-center gap-1">
        {Array.from({ length: seats }, (_, i) => (
          <Seat key={i + 1} num={i + 1} />
        ))}
      </span>
      <span className="w-6 shrink-0 text-center text-xs font-bold">{letter}</span>
    </div>
  );
}

function Hall1() {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="w-64 rounded bg-slate-800 py-2 text-center text-sm font-bold text-white">
        STAGE
      </div>

      <p className="mt-4 text-xs font-bold">1F</p>
      <div className="flex flex-col items-center gap-1">
        {HALL1_1F.map((r) => (
          <Hall1SeatRow key={r.letter} {...r} />
        ))}
      </div>

      <div className="mt-2 flex items-center gap-10">
        <Gate label="GATE 1" />
        <span className="rounded bg-slate-200 px-6 py-1 text-xs font-bold">CONSOLE</span>
        <Gate label="GATE 2" />
      </div>

      <p className="mt-6 text-xs font-bold">2F</p>
      <div className="flex flex-col items-center gap-1">
        {HALL1_2F.map((r) => (
          <Hall1FloorRow key={r.letter} {...r} />
        ))}
      </div>

      <div className="mt-2 flex w-full max-w-md items-center justify-between">
        <Gate label="GATE 3" />
        <Gate label="GATE 4" />
      </div>

      <p className="text-xs mt-2 text-slate-500">
        <span className="inline-block h-4 w-4 rounded-sm border border-blue-300 bg-blue-200 align-middle" /> 휠체어석
      </p>
    </div>
  );
}

// ---------- 2관 ----------
const HALL2_ROWS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

function GateVertical({ label, flip }: { label: string; flip?: boolean }) {
  return (
    <span
      className={`rounded border border-slate-400 bg-white px-1 py-3 text-xs font-bold [writing-mode:vertical-rl] ${flip ? "rotate-180" : ""}`}
    >
      {label}
    </span>
  );
}

function Hall2() {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="w-64 rounded bg-slate-800 py-2 text-center text-sm font-bold text-white">
        STAGE
      </div>

      <div className="relative mt-4 flex w-fit flex-col gap-1">
        {HALL2_ROWS.map((letter, idx) => (
          <div key={letter}>
            <div className="flex items-center gap-1">
              <span className="w-6 shrink-0 text-center text-xs font-bold">{letter}</span>
              <span className="flex gap-1">
                {Array.from({ length: 10 }, (_, i) => (
                  <Seat key={i + 1} num={i + 1} />
                ))}
              </span>
            </div>
            {idx === 2 && (
              <div className="relative flex items-center justify-center py-2">
                <span className="text-xs text-slate-400">통로</span>
                <span className="absolute -left-14 top-1/2 -translate-y-1/2">
                  <GateVertical label="GATE 1" />
                </span>
                <span className="absolute -right-14 top-1/2 -translate-y-1/2">
                  <GateVertical label="GATE 2" flip />
                </span>
              </div>
            )}
          </div>
        ))}

        <div className="mt-2 flex items-center gap-1">
          <span className="w-6 shrink-0 text-center text-xs font-bold">K</span>
          <span className="flex w-[276px] items-center justify-between">
            <span className="flex gap-1">
              <WheelchairSeat num={1} />
              <WheelchairSeat num={2} />
            </span>
            <span className="rounded bg-slate-200 px-6 py-1 text-xs font-bold">CONSOLE</span>
            <span className="flex gap-1">
              <WheelchairSeat num={3} />
              <WheelchairSeat num={4} />
            </span>
          </span>
        </div>
      </div>

      <p className="text-xs mt-2 text-slate-500">
        <span className="inline-block h-4 w-4 rounded-sm border border-blue-300 bg-blue-200 align-middle" /> 휠체어석
      </p>
    </div>
  );
}

export default function VenueSeatMap({ hall }: { hall: HallKey }) {
  return hall === "hall1" ? <Hall1 /> : <Hall2 />;
}