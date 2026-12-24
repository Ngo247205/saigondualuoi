"use client";
import * as React from "react";
import { createSlideScene, wrapStudioText } from "@/lib/studio-layout";
import type { StudioProject, StudioSlide } from "@/lib/studio-model";

export function SlidePreview({
  project,
  slide,
  index = 0,
  label = "Xem trước slide",
}: {
  project: StudioProject;
  slide: StudioSlide;
  index?: number;
  label?: string;
}) {
  const scene = createSlideScene(project, slide, index);
  const clip = React.useId().replace(/:/g, "");

  return (
    <svg viewBox="0 0 1280 720" className="studio-slide-svg" role="img" aria-label={label}>
      <defs>
        <clipPath id={clip}>
          <rect width="1280" height="720" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width="1280" height="720" fill={`#${scene.background}`} />
        {scene.nodes.map((node, nodeIndex) => {
          if (node.kind === "shape") {
            if (node.ellipse) {
              return (
                <ellipse
                  key={nodeIndex}
                  cx={node.x + node.w / 2}
                  cy={node.y + node.h / 2}
                  rx={node.w / 2}
                  ry={node.h / 2}
                  fill={`#${node.color}`}
                  stroke={node.strokeColor ? `#${node.strokeColor}` : undefined}
                  strokeWidth={node.strokeWidth}
                />
              );
            }
            return (
              <rect
                key={nodeIndex}
                x={node.x}
                y={node.y}
                width={node.w}
                height={node.h}
                rx={node.radius ?? 0}
                ry={node.radius ?? 0}
                fill={`#${node.color}`}
                fillOpacity={node.opacity}
                stroke={node.strokeColor ? `#${node.strokeColor}` : undefined}
                strokeWidth={node.strokeWidth}
              />
            );
          }

          if (node.kind === "image") {
            return (
              <image
                key={nodeIndex}
                href={node.data}
                x={node.x}
                y={node.y}
                width={node.w}
                height={node.h}
                preserveAspectRatio="xMidYMid slice"
              />
            );
          }

          if (node.kind === "table") {
            const allRows = [node.headers, ...node.rows];
            const rowH = node.h / Math.max(1, allRows.length);
            const colW = node.w / Math.max(1, node.headers.length);
            return (
              <g key={nodeIndex}>
                {allRows.map((row, rowIdx) => {
                  const isHeader = rowIdx === 0;
                  const y = node.y + rowIdx * rowH;
                  const fill = isHeader ? node.headerBg : rowIdx % 2 === 1 ? node.rowBg : node.stripeBg;
                  const color = isHeader ? node.headerColor : node.ink;
                  return (
                    <g key={rowIdx}>
                      {row.map((cell, colIdx) => {
                        const x = node.x + colIdx * colW;
                        const lines = wrapStudioText(cell, colW - 24, node.fontSize);
                        return (
                          <g key={colIdx}>
                            <rect
                              x={x}
                              y={y}
                              width={colW}
                              height={rowH}
                              fill={`#${fill}`}
                              stroke={`#${node.borderColor}`}
                              strokeWidth={1.2}
                            />
                            <text
                              x={x + 12}
                              y={y + 12 + node.fontSize * 0.92}
                              fontSize={node.fontSize}
                              fontFamily={`${node.font}, sans-serif`}
                              fill={`#${color}`}
                              fontWeight={isHeader ? 700 : 400}
                            >
                              {lines.slice(0, 3).map((line, lineIdx) => (
                                <tspan key={lineIdx} x={x + 12} dy={lineIdx ? node.fontSize * 1.2 : 0}>
                                  {line || " "}
                                </tspan>
                              ))}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  );
                })}
              </g>
            );
          }

          const anchor = node.align === "center" ? "middle" : node.align === "right" ? "end" : "start";
          const tx =
            node.align === "center"
              ? node.x + node.w / 2
              : node.align === "right"
                ? node.x + node.w
                : node.x;

          return (
            <text
              key={nodeIndex}
              x={tx}
              y={node.y + node.size * 0.92}
              fontSize={node.size}
              fontFamily={`${node.font}, sans-serif`}
              fill={`#${node.color}`}
              fontWeight={node.bold ? 700 : 400}
              textAnchor={anchor}
            >
              {node.lines.map((line, row) => (
                <tspan key={row} x={tx} dy={row ? node.size * 1.24 : 0}>
                  {line || " "}
                </tspan>
              ))}
            </text>
          );
        })}
      </g>
    </svg>
  );
}
