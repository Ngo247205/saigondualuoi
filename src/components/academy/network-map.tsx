import {
  Globe2,
  Printer,
  Database,
  Settings2,
  Wifi,
  ShieldCheck,
  LockKeyhole,
  Check,
} from "lucide-react";
import { routes } from "@/lib/academy/defense";

export function NetworkMap({
  value,
  onChange,
  group = "Wi-Fi khách",
}: {
  value: number;
  onChange?: (v: number) => void;
  group?: string;
}) {
  return (
    <div className="net-map">
      <svg
        viewBox="0 0 500 300"
        aria-hidden="true"
        className="block w-full"
        fill="none"
      >
        <defs>
          <linearGradient id="net-face" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#22d3ee" />
            <stop offset=".75" stopColor="#2464ed" />
            <stop offset="1" stopColor="#5b42fb" />
          </linearGradient>
          <radialGradient id="net-fog">
            <stop stopColor="#135ae7" stopOpacity=".46" />
            <stop offset="1" stopColor="#1954e3" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="250" cy="150" r="150" fill="url(#net-fog)" />
        {[75, 102, 132].map((r) => (
          <circle
            key={r}
            cx="250"
            cy="150"
            r={r}
            stroke="#4297db"
            strokeDasharray={r === 102 ? "4 8" : undefined}
            opacity=".33"
          />
        ))}
        {routes.map((label, i) => {
          const x = i % 2 ? 422 : 78,
            y = i > 1 ? 244 : 56;
          const enabled = !!(value & (1 << i));
          const Icon = [Globe2, Printer, Database, Settings2][i];
          const Status = enabled ? Check : LockKeyhole;
          const tone = enabled ? "#56f5d2" : "#a5bada";
          const path =
            "M250 150 L " +
            (x < 250 ? 180 : 320) +
            " " +
            150 +
            " L" +
            (x < 250 ? 130 : 370) +
            " " +
            y +
            " H" +
            x;
          return (
            <g key={label}>
              <path
                d={path}
                stroke={tone}
                strokeOpacity={enabled ? 0.63 : 0.38}
                strokeWidth="2"
                strokeDasharray={enabled ? undefined : "5 6"}
              />
              {enabled && (
                <path
                  className="net-pulse"
                  d={path}
                  stroke={tone}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray="3 44"
                />
              )}
              <rect
                x={x - 64}
                y={y - 41}
                width="128"
                height="82"
                rx="18"
                stroke={tone}
                strokeOpacity=".65"
                fill={enabled ? "#0b3342" : "#122342"}
              />
              <Icon
                x={x - 15}
                y={y - 29}
                size={30}
                stroke={tone}
                strokeWidth={1.7}
              />
              <text
                x={x}
                y={y + 26}
                fontSize="18"
                fontWeight="600"
                textAnchor="middle"
                fill="#e6f6ff"
              >
                {label}
              </text>
              <Status size={16} x={x + 37} y={y - 32} stroke={tone} />
            </g>
          );
        })}
        <g transform="translate(250 142)">
          <path
            d="M0 -57 L49 -36 V-5 Q49 37 0 62 Q-49 37 -49 -5 V-36Z"
            fill="url(#net-face)"
            stroke="#83eaff"
            strokeWidth="2"
          />
          {onChange ? (
            <Wifi x="-29" y="-28" size={58} stroke="white" />
          ) : (
            <ShieldCheck
              x="-31"
              y="-31"
              size={62}
              stroke="white"
              strokeWidth={1.6}
            />
          )}
          <text
            x="0"
            y="90"
            fill="#adebff"
            textAnchor="middle"
            fontWeight="600"
            fontSize="17"
          >
            {group}
          </text>
        </g>
      </svg>
      {onChange &&
        routes.map((r, i) => (
          <button
            key={r}
            type="button"
            className="net-hit"
            style={{
              left: i % 2 ? "71.6%" : "2.8%",
              top: i > 1 ? "67.67%" : "5%",
            }}
            onClick={() => onChange(value ^ (1 << i))}
            aria-pressed={!!(value & (1 << i))}
            aria-label={r}
          />
        ))}
    </div>
  );
}
