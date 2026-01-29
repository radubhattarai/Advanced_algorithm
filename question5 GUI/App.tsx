
import React, { useState, useCallback, useMemo } from 'react';
import { Node, Edge, NodeType, TreeNode, GraphState } from './types';
import { 
  computeMST, 
  findKDisjointPaths, 
  flattenTree, 
  buildBalancedTree, 
  getDisconnectedNodes,
  assignFrequencies
} from './algorithms';
import NetworkGraph from './components/NetworkGraph';
import CommandHierarchy from './components/CommandHierarchy';
import { 
  Activity, 
  AlertTriangle, 
  GitBranch, 
  Layers, 
  Map as MapIcon, 
  Play, 
  RefreshCcw, 
  ShieldAlert, 
  Trash2, 
  Zap,
  BookOpen
} from 'lucide-react';

const INITIAL_NODES: Node[] = [
  { id: '1', name: 'Metro HQ', x: 400, y: 300, type: NodeType.Hub, isFailed: false },
  { id: '2', name: 'North Supply', x: 400, y: 100, type: NodeType.SupplyCenter, isFailed: false },
  { id: '3', name: 'East Outpost', x: 700, y: 300, type: NodeType.Normal, isFailed: false },
  { id: '4', name: 'West Hub', x: 100, y: 300, type: NodeType.Hub, isFailed: false },
  { id: '5', name: 'South Station', x: 400, y: 500, type: NodeType.Normal, isFailed: false },
];

const INITIAL_EDGES: Edge[] = [
  { id: 'e1', u: '1', v: '2', weight: 10, isVulnerable: false, isMST: false, isPath: false },
  { id: 'e2', u: '1', v: '3', weight: 15, isVulnerable: true, isMST: false, isPath: false },
  { id: 'e3', u: '1', v: '4', weight: 12, isVulnerable: false, isMST: false, isPath: false },
  { id: 'e4', u: '1', v: '5', weight: 20, isVulnerable: false, isMST: false, isPath: false },
  { id: 'e5', u: '2', v: '3', weight: 8, isVulnerable: false, isMST: false, isPath: false },
  { id: 'e6', u: '4', v: '5', weight: 14, isVulnerable: false, isMST: false, isPath: false },
];

const INITIAL_TREE: TreeNode = {
  id: 't1', value: 'National HQ',
  left: {
    id: 't2', value: 'Regional Command A',
    left: { id: 't4', value: 'Unit 101', left: null, right: null },
    right: { id: 't5', value: 'Unit 102', left: null, right: null }
  },
  right: {
    id: 't3', value: 'Regional Command B',
    left: { id: 't6', value: 'Unit 201', left: null, right: null },
    right: { id: 't7', value: 'Unit 202', left: null, right: null }
  }
};

const App: React.FC = () => {
  const [nodes, setNodes] = useState<Node[]>(INITIAL_NODES);
  const [edges, setEdges] = useState<Edge[]>(INITIAL_EDGES);
  const [commandTree, setCommandTree] = useState<TreeNode>(INITIAL_TREE);
  const [activeMode, setActiveMode] = useState<'view' | 'addNode' | 'addEdge' | 'failure' | 'path'>('view');
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  const [simulationLog, setSimulationLog] = useState<string[]>(["System Initialized. Awaiting user command..."]);
  const [showTree, setShowTree] = useState(false);

  const addLog = (msg: string) => {
    setSimulationLog(prev => [msg, ...prev].slice(0, 10));
  };

  const handleClearHighlight = useCallback(() => {
    setEdges(prev => prev.map(e => ({ ...e, isMST: false, isPath: false })));
    setNodes(prev => prev.map(n => ({ ...n, color: undefined })));
    setSelectedNodes([]);
  }, []);

  const handleComputeMST = useCallback(() => {
    const mstIds = computeMST(nodes, edges);
    setEdges(prev => prev.map(e => ({ ...e, isMST: mstIds.includes(e.id), isPath: false })));
    addLog(`MST Computed: ${mstIds.length} critical connections identified.`);
  }, [nodes, edges]);

  const handleRebalanceTree = useCallback(() => {
    const flattened = flattenTree(commandTree).sort((a, b) => a.value.localeCompare(b.value));
    const balanced = buildBalancedTree(flattened, 0, flattened.length - 1);
    if (balanced) {
      setCommandTree(balanced);
      addLog("Command hierarchy rebalanced to minimize latency.");
    }
  }, [commandTree]);

  const handleKPaths = useCallback((k: number) => {
    if (selectedNodes.length !== 2) {
      alert("Please select exactly two nodes first.");
      return;
    }
    const { edgeIds, totalCost } = findKDisjointPaths(nodes, edges, selectedNodes[0], selectedNodes[1], k);
    const flatIds = edgeIds.flat();
    setEdges(prev => prev.map(e => ({ ...e, isPath: flatIds.includes(e.id), isMST: false })));
    addLog(`Found ${edgeIds.length} disjoint paths between selected hubs. Total Cost: ${totalCost}`);
  }, [nodes, edges, selectedNodes]);

  const handleColoring = useCallback(() => {
    const colors = assignFrequencies(nodes, edges);
    setNodes(prev => prev.map(n => ({ ...n, color: colors[n.id] })));
    addLog("Hub frequencies assigned using Greedy Graph Coloring.");
  }, [nodes, edges]);

  const handleNodeAction = useCallback((id: string) => {
    if (activeMode === 'failure') {
      setNodes(prev => prev.map(n => n.id === id ? { ...n, isFailed: !n.isFailed } : n));
      const node = nodes.find(n => n.id === id);
      const hq = nodes[0].id;
      if (node && !node.isFailed) {
        const disconnected = getDisconnectedNodes(nodes, edges, id, hq);
        addLog(`FAILURE: Node ${node.name} down. ${disconnected.length} secondary nodes disconnected.`);
      } else {
        addLog(`RECOVERY: Node ${id} restored.`);
      }
    } else if (activeMode === 'path') {
      setSelectedNodes(prev => {
        if (prev.includes(id)) return prev.filter(nid => nid !== id);
        if (prev.length >= 2) return [prev[1], id];
        return [...prev, id];
      });
    } else if (activeMode === 'addEdge') {
      setSelectedNodes(prev => {
        if (prev.includes(id)) return prev.filter(nid => nid !== id);
        if (prev.length === 1) {
          const newEdge: Edge = {
            id: `e-${Date.now()}`,
            u: prev[0],
            v: id,
            weight: Math.floor(Math.random() * 20) + 5,
            isVulnerable: false,
            isMST: false,
            isPath: false
          };
          setEdges(e => [...e, newEdge]);
          addLog(`New supply route added between nodes.`);
          return [];
        }
        return [id];
      });
    }
  }, [activeMode, nodes, edges]);

  const handleAddNode = (e: React.MouseEvent) => {
    if (activeMode !== 'addNode') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const newNode: Node = {
      id: `${nodes.length + 1}`,
      name: `Site ${nodes.length + 1}`,
      x, y,
      type: NodeType.Normal,
      isFailed: false
    };
    setNodes(prev => [...prev, newNode]);
    addLog(`New communication hub established at site ${newNode.id}.`);
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950 font-sans">
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-6 bg-slate-900 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-600 rounded-lg shadow-lg shadow-red-900/20">
            <ShieldAlert className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            INTERACTIVE EMERGENCY NETWORK SIMULATOR
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-400 bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-700">
            <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
            System Status: Operational
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Controls */}
        <aside className="w-80 bg-slate-900 border-r border-slate-800 p-6 flex flex-col gap-6 overflow-y-auto">
          <div>
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Layers className="w-4 h-4" />
              Network Designer
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => { setActiveMode('view'); handleClearHighlight(); }}
                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${activeMode === 'view' ? 'bg-slate-800 border-blue-500 text-white shadow-lg shadow-blue-500/10' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
              >
                <MapIcon className="w-5 h-5" />
                <span className="text-xs">View</span>
              </button>
              <button 
                onClick={() => setActiveMode('addNode')}
                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${activeMode === 'addNode' ? 'bg-slate-800 border-blue-500 text-white shadow-lg shadow-blue-500/10' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
              >
                <Zap className="w-5 h-5" />
                <span className="text-xs">+ Node</span>
              </button>
              <button 
                onClick={() => setActiveMode('addEdge')}
                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${activeMode === 'addEdge' ? 'bg-slate-800 border-blue-500 text-white shadow-lg shadow-blue-500/10' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
              >
                <GitBranch className="w-5 h-5" />
                <span className="text-xs">+ Route</span>
              </button>
              <button 
                onClick={() => setActiveMode('failure')}
                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${activeMode === 'failure' ? 'bg-red-950/30 border-red-500/50 text-red-400 shadow-lg shadow-red-500/10' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
              >
                <AlertTriangle className="w-5 h-5" />
                <span className="text-xs">Sim Failure</span>
              </button>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Play className="w-4 h-4" />
              Algorithmic Tasks
            </h2>
            <div className="space-y-2">
              <button 
                onClick={handleComputeMST}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 transition-all text-sm group"
              >
                <span>Q1: Dynamic MST</span>
                <GitBranch className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
              </button>
              <button 
                onClick={() => setActiveMode('path')}
                className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all text-sm group ${activeMode === 'path' ? 'bg-blue-600 border-blue-400 text-white' : 'bg-slate-800/50 hover:bg-slate-800 border-slate-700 hover:border-slate-600 text-slate-300'}`}
              >
                <span>Q2: K-Reliable Paths</span>
                <RefreshCcw className="w-4 h-4 text-emerald-400 group-hover:rotate-45 transition-transform" />
              </button>
              {activeMode === 'path' && (
                <div className="flex gap-2 px-2 mt-1">
                  <button onClick={() => handleKPaths(1)} className="flex-1 bg-slate-800 border border-slate-700 text-xs py-1 rounded-md hover:bg-slate-700">K=1</button>
                  <button onClick={() => handleKPaths(2)} className="flex-1 bg-slate-800 border border-slate-700 text-xs py-1 rounded-md hover:bg-slate-700">K=2</button>
                </div>
              )}
              <button 
                onClick={() => setShowTree(!showTree)}
                className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all text-sm group ${showTree ? 'bg-slate-800 border-blue-500' : 'bg-slate-800/50 hover:bg-slate-800 border-slate-700 hover:border-slate-600 text-slate-300'}`}
              >
                <span>Q3: Command Hierarchy</span>
                <Layers className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
              </button>
              <button 
                onClick={handleColoring}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 transition-all text-sm group"
              >
                <span>Bonus: Graph Coloring</span>
                <Activity className="w-4 h-4 text-pink-400 group-hover:scale-110 transition-transform" />
              </button>
            </div>
          </div>

          <div className="mt-auto">
             <div className="flex items-center gap-2 mb-2">
                <BookOpen className="w-4 h-4 text-slate-500" />
                <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Simulation Log</h2>
             </div>
             <div className="bg-black/40 rounded-xl p-3 border border-slate-800 font-mono text-[10px] space-y-1 max-h-48 overflow-y-auto">
               {simulationLog.map((log, i) => (
                 <div key={i} className={`${i === 0 ? 'text-emerald-400' : 'text-slate-500'}`}>
                   {`> ${log}`}
                 </div>
               ))}
             </div>
          </div>
        </aside>

        {/* Main Canvas Area */}
        <main className="flex-1 relative bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 to-black overflow-hidden" onClick={handleAddNode}>
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #475569 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
          
          <NetworkGraph 
            nodes={nodes} 
            edges={edges} 
            onNodeClick={handleNodeAction}
            selectedNodes={selectedNodes}
            activeMode={activeMode}
          />

          {showTree && (
            <div className="absolute top-8 right-8 w-[400px] h-[400px] bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-700 shadow-2xl p-6 flex flex-col z-50">
               <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-tight">Organization Flow</h3>
                  <button 
                    onClick={handleRebalanceTree}
                    className="flex items-center gap-2 px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold rounded-lg transition-colors"
                  >
                    <RefreshCcw className="w-3 h-3" />
                    OPTIMIZE
                  </button>
               </div>
               <div className="flex-1 min-h-0 bg-black/40 rounded-xl border border-slate-800 overflow-hidden">
                 <CommandHierarchy tree={commandTree} />
               </div>
               <button 
                onClick={() => setShowTree(false)}
                className="mt-4 w-full py-2 text-xs font-bold text-slate-500 hover:text-slate-300 transition-colors"
               >
                 CLOSE VIEWER
               </button>
            </div>
          )}

          {/* Mode Indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-slate-900/80 backdrop-blur-md border border-slate-700 px-6 py-3 rounded-2xl shadow-xl pointer-events-none">
            <span className="text-xs text-slate-500 uppercase font-bold tracking-widest">Active Mode</span>
            <div className="w-px h-4 bg-slate-700" />
            <span className={`text-sm font-bold ${activeMode === 'failure' ? 'text-red-500' : 'text-blue-400'}`}>
              {activeMode.toUpperCase().replace('NODE', ' NODE').replace('EDGE', ' ROUTE')}
            </span>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
