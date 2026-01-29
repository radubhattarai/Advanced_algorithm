
import React, { useMemo } from 'react';
import { TreeNode } from '../types';

interface CommandHierarchyProps {
  tree: TreeNode;
}

const CommandHierarchy: React.FC<CommandHierarchyProps> = ({ tree }) => {
  const layoutTree = useMemo(() => {
    const layout = (node: TreeNode, x: number, y: number, offset: number): TreeNode[] => {
      const nodes: TreeNode[] = [{ ...node, x, y }];
      if (node.left) {
        nodes.push(...layout(node.left, x - offset, y + 60, offset / 2));
      }
      if (node.right) {
        nodes.push(...layout(node.right, x + offset, y + 60, offset / 2));
      }
      return nodes;
    };
    return layout(tree, 200, 40, 80);
  }, [tree]);

  return (
    <svg className="w-full h-full p-4">
      {/* Links */}
      {layoutTree.map(node => (
        <React.Fragment key={`links-${node.id}`}>
          {node.left && (
            <line
              x1={node.x} y1={node.y}
              x2={layoutTree.find(n => n.id === node.left?.id)?.x}
              y2={layoutTree.find(n => n.id === node.left?.id)?.y}
              className="stroke-slate-800"
              strokeWidth="2"
            />
          )}
          {node.right && (
            <line
              x1={node.x} y1={node.y}
              x2={layoutTree.find(n => n.id === node.right?.id)?.x}
              y2={layoutTree.find(n => n.id === node.right?.id)?.y}
              className="stroke-slate-800"
              strokeWidth="2"
            />
          )}
        </React.Fragment>
      ))}

      {/* Nodes */}
      {layoutTree.map(node => (
        <g key={node.id}>
          <rect
            x={(node.x || 0) - 40} y={(node.y || 0) - 15}
            width="80" height="30" rx="8"
            className="fill-slate-900 stroke-slate-700 hover:stroke-blue-500 transition-colors"
          />
          <text
            x={node.x} y={(node.y || 0) + 1}
            className="text-[8px] fill-slate-300 font-bold uppercase tracking-tight"
            textAnchor="middle"
            dominantBaseline="middle"
          >
            {node.value}
          </text>
        </g>
      ))}
    </svg>
  );
};

export default CommandHierarchy;
