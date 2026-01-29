
import React from 'react';
import { Node, Edge, NodeType } from '../types';
import { AlertCircle, Home, Radio, Warehouse } from 'lucide-react';

interface NetworkGraphProps {
  nodes: Node[];
  edges: Edge[];
  onNodeClick: (id: string) => void;
  selectedNodes: string[];
  activeMode: string;
}

const NetworkGraph: React.FC<NetworkGraphProps> = ({ nodes, edges, onNodeClick, selectedNodes, activeMode }) => {
  const nodeColors = [
    'fill-emerald-400', 
    'fill-blue-400', 
    'fill-amber-400', 
    'fill-rose-400', 
    'fill-purple-400'
  ];

  return (
    <svg className="w-full h-full cursor-crosshair">
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      {/* Edges */}
      {edges.map(edge => {
        const u = nodes.find(n => n.id === edge.u);
        const v = nodes.find(n => n.id === edge.v);
        if (!u || !v) return null;

        let strokeColor = 'stroke-slate-800';
        let strokeWidth = '2';
        let dashArray = '';
        let opacity = '1';

        if (edge.isMST) {
          strokeColor = 'stroke-amber-400';
          strokeWidth = '4';
        } else if (edge.isPath) {
          strokeColor = 'stroke-blue-400';
          strokeWidth = '4';
          dashArray = '5,5';
        } else if (edge.isVulnerable) {
          strokeColor = 'stroke-rose-900/50';
          dashArray = '2,2';
        }

        if (u.isFailed || v.isFailed) {
          opacity = '0.2';
        }

        return (
          <g key={edge.id} className="transition-all duration-500" style={{ opacity }}>
            <line
              x1={u.x} y1={u.y} x2={v.x} y2={v.y}
              className={`${strokeColor} transition-all duration-300`}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeLinecap="round"
            />
            {/* Weight label */}
            <rect
              x={(u.x + v.x) / 2 - 10} y={(u.y + v.y) / 2 - 10}
              width="20" height="15" rx="4"
              className="fill-slate-900 stroke-slate-700"
            />
            <text
              x={(u.x + v.x) / 2} y={(u.y + v.y) / 2 + 1}
              className="text-[10px] fill-slate-500 font-bold"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {edge.weight}
            </text>
          </g>
        );
      })}

      {/* Nodes */}
      {nodes.map(node => {
        const isSelected = selectedNodes.includes(node.id);
        const Icon = node.type === NodeType.Hub ? Radio : (node.type === NodeType.SupplyCenter ? Warehouse : Home);
        
        return (
          <g 
            key={node.id} 
            className={`transition-all duration-500 group ${activeMode !== 'addNode' ? 'cursor-pointer' : 'pointer-events-none'}`}
            onClick={(e) => { e.stopPropagation(); onNodeClick(node.id); }}
            style={{ opacity: node.isFailed ? 0.4 : 1 }}
          >
            {/* Selection/Failure Ring */}
            <circle
              cx={node.x} cy={node.y} r={node.isFailed ? 30 : 25}
              className={`fill-none stroke-2 transition-all ${node.isFailed ? 'stroke-rose-500 animate-pulse' : (isSelected ? 'stroke-blue-400' : 'stroke-transparent group-hover:stroke-slate-700')}`}
            />
            
            {/* Main Node Body */}
            <circle
              cx={node.x} cy={node.y} r="20"
              className={`transition-all duration-300 ${node.isFailed ? 'fill-slate-800' : (node.color !== undefined ? nodeColors[node.color % nodeColors.length] : 'fill-slate-900')} stroke-2 ${node.isFailed ? 'stroke-slate-700' : 'stroke-slate-600'}`}
              filter={!node.isFailed ? "url(#glow)" : ""}
            />

            <foreignObject x={node.x - 10} y={node.y - 10} width="20" height="20">
              <div className="flex items-center justify-center w-full h-full">
                {node.isFailed ? (
                  <AlertCircle className="w-5 h-5 text-rose-500" />
                ) : (
                  <Icon className={`w-4 h-4 ${node.color !== undefined ? 'text-slate-900' : 'text-slate-400'}`} />
                )}
              </div>
            </foreignObject>

            {/* Label */}
            <text
              x={node.x} y={node.y + 35}
              className={`text-[11px] font-bold tracking-tight text-center transition-colors ${node.isFailed ? 'fill-rose-500/50' : (isSelected ? 'fill-blue-400' : 'fill-slate-400')}`}
              textAnchor="middle"
            >
              {node.name.toUpperCase()}
            </text>
            {node.isFailed && (
               <text
               x={node.x} y={node.y + 48}
               className="text-[9px] font-bold fill-rose-600 uppercase tracking-widest"
               textAnchor="middle"
             >
               OFFLINE
             </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export default NetworkGraph;
