"use client";

import "@xyflow/react/dist/base.css";
import { useMemo } from "react";
import { BaseEdge, Handle, Position, ReactFlow, getBezierPath, getSmoothStepPath, type Edge, type EdgeProps, type Node, type NodeProps } from "@xyflow/react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { StepIcon, iconFor } from "@/components/icons";
import { cn } from "@/lib/cn";
import { COL, ROW, type Layout, type Output, type Source } from "./flowLayout";


type SourceData = { name: string; via: string; markets?: string[]; layout: Layout };
type HubData = { layout: Layout };
type OutputData = { text: string; brand?: string; first: boolean; step: number; layout: Layout };

const hidden = "!h-px !w-px !min-h-0 !min-w-0 !border-0 !bg-transparent";

function SourceNode({ data }: NodeProps<Node<SourceData>>) {
  return (
    <div className={cn("flex h-11 items-center gap-2.5 rounded-m bg-surface px-2 shadow-edge text-text", data.layout === "row" ? "w-[210px]" : "w-[150px]")}>
      <span className="grid size-8 shrink-0 place-items-center rounded-s bg-surface-2">
        <BrandLogo name={data.name} size={20} fallback="file" />
      </span>
      <span className="min-w-0 flex-1 truncate text-[13.5px] font-[600]">{data.name}</span>
      {data.markets?.length && data.layout === "row" ? <span className="text-[10.5px] uppercase text-text-3 mono">{data.markets.join("·")}</span> : null}
      <Handle type="source" position={data.layout === "row" ? Position.Right : Position.Bottom} className={hidden} isConnectable={false} />
    </div>
  );
}

const PLATFORMS = ["n8n", "Zapier", "Make"];

function HubNode({ data }: NodeProps<Node<HubData>>) {
  return (
    <div className="flex w-[250px] flex-col items-center rounded-xl bg-surface px-5 py-6 text-center shadow-lift ring-1 ring-a-200 text-text">
      <Handle type="target" position={data.layout === "row" ? Position.Left : Position.Top} className={hidden} isConnectable={false} />
      <span className="text-[11px] uppercase text-accent-text mono">Your automation</span>
      <span className="mt-3 flex gap-2.5">
        {PLATFORMS.map((p) => (
          <span key={p} className="grid size-12 place-items-center rounded-l bg-surface-2">
            <BrandLogo name={p} size={28} />
          </span>
        ))}
      </span>
      <span className="mt-3 text-[15px] font-[600]">n8n, Zapier or Make</span>
      <span className="mt-1 text-[12px] text-text-3">Built on the platform you already use</span>
      <Handle type="source" position={data.layout === "row" ? Position.Right : Position.Bottom} className={hidden} isConnectable={false} />
    </div>
  );
}

function OutputNode({ data }: NodeProps<Node<OutputData>>) {
  return (
    <div className={cn("flex h-12 w-[290px] items-center gap-2.5 rounded-m px-2.5 shadow-edge text-text", data.first ? "bg-a-50" : "bg-surface")}>
      <Handle id="left" type="target" position={Position.Left} className={hidden} isConnectable={false} />
      <span className="w-4 shrink-0 text-center text-[11px] text-text-3 mono">{data.step}</span>
      <span className="grid size-8 shrink-0 place-items-center rounded-s bg-surface">
        {data.brand ? <BrandLogo name={data.brand} size={18} /> : <StepIcon name={iconFor(data.text)} size={16} className="text-accent-text" />}
      </span>
      <span className="min-w-0 truncate text-[13px]">{data.text}</span>
      <Handle id="up" type="target" position={Position.Top} className={hidden} isConnectable={false} />
      <Handle id="down" type="source" position={Position.Bottom} className={hidden} isConnectable={false} />
    </div>
  );
}

function FlowEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data }: EdgeProps<Edge<{ still: boolean; stair?: boolean }>>) {
  const [path] = data?.stair
    ? getSmoothStepPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, borderRadius: 8, offset: 18 })
    : getBezierPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition });
  return <BaseEdge id={id} path={path} className={data?.still ? undefined : "flow-dash"} style={{ stroke: "var(--color-a-300)", strokeWidth: 1.75, strokeDasharray: "5 6", strokeLinecap: "round" }} />;
}

const nodeTypes = { source: SourceNode, hub: HubNode, output: OutputNode };
const edgeTypes = { flow: FlowEdge };


function build(sources: Source[], outputs: Output[], layout: Layout, still: boolean) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  if (layout === "row") {
    const h = Math.max(sources.length * ROW.srcGap, outputs.length * ROW.outGap);
    const srcTop = (h - sources.length * ROW.srcGap) / 2;
    const outTop = (h - outputs.length * ROW.outGap) / 2;
    sources.forEach((s, i) => nodes.push({ id: `s${i}`, type: "source", position: { x: 0, y: srcTop + i * ROW.srcGap }, data: { ...s, layout } }));
    nodes.push({ id: "hub", type: "hub", position: { x: ROW.hubX, y: h / 2 - ROW.hubH / 2 }, data: { layout } });
    outputs.forEach((o, i) => nodes.push({ id: `o${i}`, type: "output", position: { x: ROW.outX, y: outTop + i * ROW.outGap }, data: { ...o, first: i === 0, step: i + 1, layout } }));
  } else {
    const rows = Math.ceil(sources.length / 2);
    const width = COL.colW * 2 - 10;
    sources.forEach((s, i) => nodes.push({ id: `s${i}`, type: "source", position: { x: (i % 2) * COL.colW, y: Math.floor(i / 2) * COL.srcGap }, data: { ...s, layout } }));
    const hubY = rows * COL.srcGap + 40;
    nodes.push({ id: "hub", type: "hub", position: { x: (width - 250) / 2, y: hubY }, data: { layout } });
    const outX = (width - 290) / 2;
    outputs.forEach((o, i) => nodes.push({ id: `o${i}`, type: "output", position: { x: outX, y: hubY + COL.hubH + 50 + i * COL.outGap }, data: { ...o, first: i === 0, step: i + 1, layout } }));
  }
  sources.forEach((_, i) => edges.push({ id: `es${i}`, source: `s${i}`, target: "hub", type: "flow", data: { still } }));
  outputs.forEach((_, i) => edges.push({ id: `eo${i}`, source: "hub", target: `o${i}`, targetHandle: "left", type: "flow", data: { still } }));
  outputs.slice(1).forEach((_, i) => edges.push({ id: `ed${i}`, source: `o${i}`, sourceHandle: "down", target: `o${i + 1}`, targetHandle: "up", type: "flow", data: { still, stair: true } }));
  return { nodes, edges };
}

export default function LeadFlowCanvas({ sources, outputs, layout, still }: { sources: Source[]; outputs: Output[]; layout: Layout; still: boolean }) {
  const { nodes, edges } = useMemo(() => build(sources, outputs, layout, still), [sources, outputs, layout, still]);
  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      fitView
      fitViewOptions={{ padding: 0.05, maxZoom: 1 }}
      maxZoom={1}
      nodesDraggable={false}
      nodesConnectable={false}
      elementsSelectable={false}
      panOnDrag={false}
      panOnScroll={false}
      zoomOnScroll={false}
      zoomOnPinch={false}
      zoomOnDoubleClick={false}
      preventScrolling={false}
      proOptions={{ hideAttribution: true }}
      className="light !bg-transparent text-text"
    />
  );
}
