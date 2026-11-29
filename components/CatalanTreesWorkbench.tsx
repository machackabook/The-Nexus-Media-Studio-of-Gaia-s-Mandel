'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Network, 
  GitBranch, 
  Play, 
  Pause, 
  RotateCcw, 
  RotateCw, 
  ChevronRight, 
  ChevronLeft, 
  Info, 
  Check, 
  Copy, 
  Sparkles, 
  Calculator, 
  Sliders, 
  BookOpen, 
  Eye, 
  Layers, 
  Compass, 
  Code, 
  Shapes, 
  Sigma, 
  Flame, 
  ArrowRight,
  Maximize2,
  RefreshCw,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types & Data Structures ---

export interface CatalanTree {
  id: number;
  code: string;
  name: string;
  shortDesc: string;
  structureCategory: 'Left-Heavy' | 'Zig-Zag' | 'Balanced' | 'Right-Heavy';
  height: number;
  rootKey: number;
  parenthesization: string;
  dyckWord: string;
  dyckSteps: ('U' | 'D')[];
  triangulationChords: [number, number][]; // vertex indices on pentagon 0..4
  tamariNeighbors: {
    leftRotationTarget?: number;
    rightRotationTarget?: number;
    rotationDesc?: string;
  };
  traversals: {
    inOrder: number[];
    preOrder: number[];
    postOrder: number[];
  };
  polishPrefix: string;
  reversePolishPostfix: string;
  // Node coordinates for SVG rendering: normalized (x: 0..100, y: 0..100)
  nodes: { id: string; val: number; x: number; y: number; level: number; role: 'root' | 'left' | 'right' }[];
  edges: { from: string; to: string; type: 'L' | 'R' }[];
  asciiArt: string;
  latexTikz: string;
  recurrenceContribution: 'C0*C2' | 'C1*C1' | 'C2*C0';
  recurrenceNote: string;
}

// 5 Canonical Binary Trees on 3 Vertices with BST keys {1, 2, 3}
export const CATALAN_TREES: CatalanTree[] = [
  {
    id: 1,
    code: 'T₁',
    name: 'Left Linear Chain (Left-Left)',
    shortDesc: 'Degenerate stick tree completely skewed to the left; minimal height-efficiency.',
    structureCategory: 'Left-Heavy',
    height: 3,
    rootKey: 3,
    parenthesization: '((x₁ ⋆ x₂) ⋆ x₃)',
    dyckWord: 'UUUDDD',
    dyckSteps: ['U', 'U', 'U', 'D', 'D', 'D'],
    triangulationChords: [[0, 2], [0, 3]],
    tamariNeighbors: {
      leftRotationTarget: 2,
      rotationDesc: 'Left rotate on edge (1-2) converts T₁ into T₂ (Zig-Zag Left).'
    },
    traversals: {
      inOrder: [1, 2, 3],
      preOrder: [3, 2, 1],
      postOrder: [1, 2, 3]
    },
    polishPrefix: '⋆ ⋆ x₁ x₂ x₃',
    reversePolishPostfix: 'x₁ x₂ ⋆ x₃ ⋆',
    nodes: [
      { id: 'n3', val: 3, x: 70, y: 18, level: 0, role: 'root' },
      { id: 'n2', val: 2, x: 45, y: 50, level: 1, role: 'left' },
      { id: 'n1', val: 1, x: 20, y: 82, level: 2, role: 'left' }
    ],
    edges: [
      { from: 'n3', to: 'n2', type: 'L' },
      { from: 'n2', to: 'n1', type: 'L' }
    ],
    asciiArt: `    (3)\n   /\n (2)\n /\n(1)`,
    latexTikz: `\\node {3} child { node {2} child { node {1} } child[missing] } child[missing];`,
    recurrenceContribution: 'C2*C0',
    recurrenceNote: 'Root (3) has 2 nodes in its left subtree and 0 in its right: C₂ × C₀ = 2 × 1 = 2 trees.'
  },
  {
    id: 2,
    code: 'T₂',
    name: 'Left Zig-Zag (Left-Right)',
    shortDesc: 'Left child possesses a right sub-branch, forming an internal dogleg knee.',
    structureCategory: 'Zig-Zag',
    height: 3,
    rootKey: 3,
    parenthesization: '(x₁ ⋆ (x₂ ⋆ x₃))',
    dyckWord: 'UUDUDD',
    dyckSteps: ['U', 'U', 'D', 'U', 'D', 'D'],
    triangulationChords: [[0, 3], [1, 3]],
    tamariNeighbors: {
      rightRotationTarget: 1,
      leftRotationTarget: 4,
      rotationDesc: 'Right rotate on (1-2) reverts to T₁; Left rotate on root (3) transforms into T₄.'
    },
    traversals: {
      inOrder: [1, 2, 3],
      preOrder: [3, 1, 2],
      postOrder: [2, 1, 3]
    },
    polishPrefix: '⋆ x₁ ⋆ x₂ x₃',
    reversePolishPostfix: 'x₁ x₂ x₃ ⋆ ⋆',
    nodes: [
      { id: 'n3', val: 3, x: 70, y: 18, level: 0, role: 'root' },
      { id: 'n1', val: 1, x: 30, y: 50, level: 1, role: 'left' },
      { id: 'n2', val: 2, x: 55, y: 82, level: 2, role: 'right' }
    ],
    edges: [
      { from: 'n3', to: 'n1', type: 'L' },
      { from: 'n1', to: 'n2', type: 'R' }
    ],
    asciiArt: `    (3)\n   /\n (1)\n   \\\n   (2)`,
    latexTikz: `\\node {3} child { node {1} child[missing] child { node {2} } } child[missing];`,
    recurrenceContribution: 'C2*C0',
    recurrenceNote: 'Root (3) has 2 nodes in its left subtree and 0 in its right: C₂ × C₀ = 2 × 1 = 2 trees.'
  },
  {
    id: 3,
    code: 'T₃',
    name: 'Balanced Symmetric Fork (Roof)',
    shortDesc: 'Root with symmetric single left and single right children; optimal height = 2.',
    structureCategory: 'Balanced',
    height: 2,
    rootKey: 2,
    parenthesization: '((x₁ ⋆ x₂) ⋆ (x₃))',
    dyckWord: 'UUDDUD',
    dyckSteps: ['U', 'U', 'D', 'D', 'U', 'D'],
    triangulationChords: [[0, 2], [2, 4]],
    tamariNeighbors: {
      rightRotationTarget: 1,
      leftRotationTarget: 5,
      rotationDesc: 'Right rotation at root yields T₁; Left rotation at root yields T₅.'
    },
    traversals: {
      inOrder: [1, 2, 3],
      preOrder: [2, 1, 3],
      postOrder: [1, 3, 2]
    },
    polishPrefix: '⋆ x₁ x₂ ⋆ x₃',
    reversePolishPostfix: 'x₁ x₂ ⋆ x₃ ⋆',
    nodes: [
      { id: 'n2', val: 2, x: 50, y: 22, level: 0, role: 'root' },
      { id: 'n1', val: 1, x: 25, y: 70, level: 1, role: 'left' },
      { id: 'n3', val: 3, x: 75, y: 70, level: 1, role: 'right' }
    ],
    edges: [
      { from: 'n2', to: 'n1', type: 'L' },
      { from: 'n2', to: 'n3', type: 'R' }
    ],
    asciiArt: `    (2)\n   /   \\\n (1)   (3)`,
    latexTikz: `\\node {2} child { node {1} } child { node {3} };`,
    recurrenceContribution: 'C1*C1',
    recurrenceNote: 'Root (2) has 1 node in left and 1 node in right subtree: C₁ × C₁ = 1 × 1 = 1 tree.'
  },
  {
    id: 4,
    code: 'T₄',
    name: 'Right Zig-Zag (Right-Left)',
    shortDesc: 'Right child branches leftward; mirror reflection of Tree 2.',
    structureCategory: 'Zig-Zag',
    height: 3,
    rootKey: 1,
    parenthesization: '(x₁ ⋆ ((x₂ ⋆ x₃)))',
    dyckWord: 'UDUUDD',
    dyckSteps: ['U', 'D', 'U', 'U', 'D', 'D'],
    triangulationChords: [[1, 4], [1, 3]],
    tamariNeighbors: {
      rightRotationTarget: 2,
      leftRotationTarget: 5,
      rotationDesc: 'Right rotate on root transforms to T₂; Left rotate on (2-3) converts into T₅.'
    },
    traversals: {
      inOrder: [1, 2, 3],
      preOrder: [1, 3, 2],
      postOrder: [2, 3, 1]
    },
    polishPrefix: '⋆ x₁ ⋆ x₃ x₂',
    reversePolishPostfix: 'x₁ x₂ x₃ ⋆ ⋆',
    nodes: [
      { id: 'n1', val: 1, x: 30, y: 18, level: 0, role: 'root' },
      { id: 'n3', val: 3, x: 70, y: 50, level: 1, role: 'right' },
      { id: 'n2', val: 2, x: 45, y: 82, level: 2, role: 'left' }
    ],
    edges: [
      { from: 'n1', to: 'n3', type: 'R' },
      { from: 'n3', to: 'n2', type: 'L' }
    ],
    asciiArt: ` (1)\n   \\\n   (3)\n   /\n (2)`,
    latexTikz: `\\node {1} child[missing] child { node {3} child { node {2} } child[missing] };`,
    recurrenceContribution: 'C0*C2',
    recurrenceNote: 'Root (1) has 0 nodes in left and 2 in right subtree: C₀ × C₂ = 1 × 2 = 2 trees.'
  },
  {
    id: 5,
    code: 'T₅',
    name: 'Right Linear Chain (Right-Right)',
    shortDesc: 'Pure right-skewed stick; top element in the Tamari lattice, dual to T₁.',
    structureCategory: 'Right-Heavy',
    height: 3,
    rootKey: 1,
    parenthesization: '(x₁ ⋆ (x₂ ⋆ x₃))',
    dyckWord: 'UDUDUD',
    dyckSteps: ['U', 'D', 'U', 'D', 'U', 'D'],
    triangulationChords: [[1, 4], [2, 4]],
    tamariNeighbors: {
      rightRotationTarget: 4,
      rotationDesc: 'Right rotate on edge (2-3) converts T₅ back into T₄ (Zig-Zag Right).'
    },
    traversals: {
      inOrder: [1, 2, 3],
      preOrder: [1, 2, 3],
      postOrder: [3, 2, 1]
    },
    polishPrefix: '⋆ x₁ ⋆ x₂ x₃',
    reversePolishPostfix: 'x₁ x₂ x₃ ⋆ ⋆',
    nodes: [
      { id: 'n1', val: 1, x: 30, y: 18, level: 0, role: 'root' },
      { id: 'n2', val: 2, x: 55, y: 50, level: 1, role: 'right' },
      { id: 'n3', val: 3, x: 80, y: 82, level: 2, role: 'right' }
    ],
    edges: [
      { from: 'n1', to: 'n2', type: 'R' },
      { from: 'n2', to: 'n3', type: 'R' }
    ],
    asciiArt: ` (1)\n   \\\n   (2)\n     \\\n     (3)`,
    latexTikz: `\\node {1} child[missing] child { node {2} child[missing] child { node {3} } };`,
    recurrenceContribution: 'C0*C2',
    recurrenceNote: 'Root (1) has 0 nodes in left and 2 in right subtree: C₀ × C₂ = 1 × 2 = 2 trees.'
  }
];

// Catalan sequence formula: C_n = (1 / (n + 1)) * (2n choose n)
function catalanNumber(n: number): number {
  if (n <= 1) return 1;
  let res = 1;
  for (let i = 1; i <= n; i++) {
    res = (res * (2 * n - (n - i))) / i;
  }
  return Math.round(res / (n + 1));
}

export function CatalanTreesWorkbench() {
  const [selectedTreeId, setSelectedTreeId] = useState<number>(3); // Default to balanced T3
  const [activeTab, setActiveTab] = useState<'gallery' | 'associahedron' | 'bijections' | 'traversal' | 'recurrence' | 'sandbox'>('gallery');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Traversal animation states
  const [traversalType, setTraversalType] = useState<'inOrder' | 'preOrder' | 'postOrder'>('inOrder');
  const [traversalStep, setTraversalStep] = useState<number>(-1);
  const [isPlayingTraversal, setIsPlayingTraversal] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(800);

  // Recurrence interactive n slider
  const [calcN, setCalcN] = useState<number>(3);

  // Sandbox builder state for 3 vertices {1, 2, 3}
  const [customRoot, setCustomRoot] = useState<number>(2);
  const [customLeftChild, setCustomLeftChild] = useState<number | null>(1);
  const [customRightChild, setCustomRightChild] = useState<number | null>(3);
  const [customSubLeft, setCustomSubLeft] = useState<{ parent: number; side: 'L' | 'R'; child: number } | null>(null);

  const selectedTree = useMemo(() => {
    return CATALAN_TREES.find(t => t.id === selectedTreeId) || CATALAN_TREES[2];
  }, [selectedTreeId]);

  // Copy helper
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(label);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Traversal Auto-Play Loop
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlayingTraversal) {
      timer = setInterval(() => {
        setTraversalStep(prev => {
          if (prev >= 2) {
            setIsPlayingTraversal(false);
            return 2;
          }
          return prev + 1;
        });
      }, playbackSpeed);
    }
    return () => clearInterval(timer);
  }, [isPlayingTraversal, playbackSpeed]);

  const currentTraversalArray = selectedTree.traversals[traversalType];
  const activeHighlightedNodeVal = traversalStep >= 0 && traversalStep < 3 ? currentTraversalArray[traversalStep] : null;

  return (
    <div className="flex-1 flex flex-col h-full bg-[#09090b] text-neutral-200 overflow-hidden font-sans select-none">
      
      {/* Top Banner & Control Deck */}
      <div className="border-b border-[#27272a] bg-[#121214]/80 backdrop-blur-md px-6 py-4 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
              <Network className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-black tracking-[0.2em] text-white uppercase">
                  Catalan Combinatorics Engine
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  C₃ = 5 Binary Trees
                </span>
                <span className="text-[10px] text-neutral-500 font-mono tracking-wider">
                  |V| = 3 Vertices
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Exhaustive enumeration of rooted binary search trees on three vertices, isomorphism bijections, and the 2D Stasheff Associahedron.
              </p>
            </div>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center bg-[#18181b] p-1 rounded-xl border border-[#27272a] text-xs">
          {[
            { id: 'gallery', label: 'Tree Gallery (5)', icon: Layers },
            { id: 'associahedron', label: 'Associahedron (K₃)', icon: Shapes },
            { id: 'bijections', label: 'Catalan Bijections', icon: GitBranch },
            { id: 'traversal', label: 'Traversal Player', icon: Play },
            { id: 'recurrence', label: 'Recurrence Math', icon: Sigma },
            { id: 'sandbox', label: 'Tree Classifier', icon: Calculator }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setIsPlayingTraversal(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                  isActive 
                    ? 'bg-cyan-500 text-black shadow-[0_0_12px_rgba(6,182,212,0.4)]' 
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workspace Area */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left / Center Interactive Stage */}
        <div className="flex-1 flex flex-col overflow-y-auto p-6 space-y-6 custom-scrollbar">

          {/* TAB 1: GALLERY VIEW (All 5 Trees Side-by-Side + Deep Inspector) */}
          {activeTab === 'gallery' && (
            <div className="space-y-6">
              
              {/* Quick Selector Cards for all 5 Trees */}
              <div className="grid grid-cols-5 gap-3">
                {CATALAN_TREES.map((tree) => {
                  const isSelected = selectedTreeId === tree.id;
                  return (
                    <motion.div
                      key={tree.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedTreeId(tree.id)}
                      className={`relative p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected 
                          ? 'bg-cyan-950/20 border-cyan-500/60 shadow-[0_0_20px_rgba(6,182,212,0.2)] ring-1 ring-cyan-500/40' 
                          : 'bg-[#121214] border-[#27272a] hover:border-neutral-600 hover:bg-[#18181b]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[11px] font-mono font-black px-2 py-0.5 rounded-md ${
                          isSelected ? 'bg-cyan-500 text-black font-extrabold' : 'bg-neutral-800 text-neutral-300'
                        }`}>
                          {tree.code}
                        </span>
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded uppercase font-bold ${
                          tree.structureCategory === 'Balanced' 
                            ? 'text-emerald-400 bg-emerald-500/10' 
                            : tree.structureCategory === 'Zig-Zag'
                            ? 'text-amber-400 bg-amber-500/10'
                            : 'text-purple-400 bg-purple-500/10'
                        }`}>
                          H={tree.height}
                        </span>
                      </div>

                      {/* Mini Tree Diagram */}
                      <div className="h-28 w-full flex items-center justify-center my-1 bg-[#09090b]/60 rounded-xl p-1 relative border border-white/5">
                        <svg viewBox="0 0 100 100" className="w-full h-full">
                          {/* Edges */}
                          {tree.edges.map((e, idx) => {
                            const fromN = tree.nodes.find(n => n.id === e.from)!;
                            const toN = tree.nodes.find(n => n.id === e.to)!;
                            return (
                              <line
                                key={idx}
                                x1={fromN.x}
                                y1={fromN.y}
                                x2={toN.x}
                                y2={toN.y}
                                stroke={isSelected ? '#06b6d4' : '#52525b'}
                                strokeWidth="3"
                                strokeLinecap="round"
                              />
                            );
                          })}
                          {/* Nodes */}
                          {tree.nodes.map((node) => (
                            <g key={node.id}>
                              <circle
                                cx={node.x}
                                cy={node.y}
                                r="11"
                                fill={isSelected ? '#0e7490' : '#27272a'}
                                stroke={isSelected ? '#22d3ee' : '#71717a'}
                                strokeWidth="2.5"
                              />
                              <text
                                x={node.x}
                                y={node.y + 4}
                                textAnchor="middle"
                                fill="#ffffff"
                                fontSize="11"
                                fontWeight="bold"
                                fontFamily="monospace"
                              >
                                {node.val}
                              </text>
                            </g>
                          ))}
                        </svg>
                      </div>

                      <div className="mt-2 text-center">
                        <div className="text-[10px] font-bold text-white truncate">{tree.name}</div>
                        <div className="text-[9px] font-mono text-neutral-400 mt-0.5 truncate">{tree.parenthesization}</div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Detailed Dual-Pane Inspector for Selected Tree */}
              <div className="grid grid-cols-12 gap-6 bg-[#121214] border border-[#27272a] rounded-2xl p-6">
                
                {/* SVG High-Res Visualizer */}
                <div className="col-span-12 lg:col-span-5 flex flex-col items-center justify-center bg-[#09090b] rounded-2xl border border-white/5 p-6 relative">
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-950/60 px-2.5 py-1 rounded-lg border border-cyan-800/40">
                      CANONICAL BST {selectedTree.code}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400">
                      Root = Key {selectedTree.rootKey}
                    </span>
                  </div>

                  <div className="w-64 h-64 relative my-4">
                    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_25px_rgba(6,182,212,0.15)]">
                      {/* Depth Guide Lines */}
                      <line x1="5" y1="20" x2="95" y2="20" stroke="#27272a" strokeDasharray="3 3" strokeWidth="0.8" />
                      <line x1="5" y1="50" x2="95" y2="50" stroke="#27272a" strokeDasharray="3 3" strokeWidth="0.8" />
                      <line x1="5" y1="80" x2="95" y2="80" stroke="#27272a" strokeDasharray="3 3" strokeWidth="0.8" />
                      <text x="8" y="18" fill="#52525b" fontSize="5" fontFamily="monospace">DEPTH 0</text>
                      <text x="8" y="48" fill="#52525b" fontSize="5" fontFamily="monospace">DEPTH 1</text>
                      <text x="8" y="78" fill="#52525b" fontSize="5" fontFamily="monospace">DEPTH 2</text>

                      {/* Animated Connecting Edges */}
                      {selectedTree.edges.map((e, idx) => {
                        const fromN = selectedTree.nodes.find(n => n.id === e.from)!;
                        const toN = selectedTree.nodes.find(n => n.id === e.to)!;
                        return (
                          <g key={idx}>
                            <line
                              x1={fromN.x}
                              y1={fromN.y}
                              x2={toN.x}
                              y2={toN.y}
                              stroke="#06b6d4"
                              strokeWidth="3.5"
                              strokeLinecap="round"
                            />
                            {/* Branch Direction Label */}
                            <text
                              x={(fromN.x + toN.x) / 2 + (e.type === 'L' ? -6 : 6)}
                              y={(fromN.y + toN.y) / 2}
                              fill="#67e8f9"
                              fontSize="6"
                              fontWeight="bold"
                              fontFamily="monospace"
                            >
                              {e.type === 'L' ? 'L' : 'R'}
                            </text>
                          </g>
                        );
                      })}

                      {/* Vertex Nodes with Pulse */}
                      {selectedTree.nodes.map((node) => {
                        const isTraversing = activeHighlightedNodeVal === node.val;
                        return (
                          <g key={node.id} className="transition-all duration-300">
                            {isTraversing && (
                              <circle
                                cx={node.x}
                                cy={node.y}
                                r="18"
                                fill="none"
                                stroke="#f59e0b"
                                strokeWidth="2"
                                className="animate-ping opacity-75"
                              />
                            )}
                            <circle
                              cx={node.x}
                              cy={node.y}
                              r="13"
                              fill={isTraversing ? '#d97706' : '#0891b2'}
                              stroke={isTraversing ? '#fef3c7' : '#22d3ee'}
                              strokeWidth="3"
                              className="filter drop-shadow-[0_0_8px_rgba(6,182,212,0.6)] cursor-pointer"
                            />
                            <text
                              x={node.x}
                              y={node.y + 4.5}
                              textAnchor="middle"
                              fill="#ffffff"
                              fontSize="12"
                              fontWeight="900"
                              fontFamily="monospace"
                            >
                              {node.val}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className="w-full flex items-center justify-between text-[10px] text-neutral-400 border-t border-[#27272a] pt-3 font-mono">
                    <span>BST In-Order Invariant:</span>
                    <span className="text-emerald-400 font-bold bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/40">
                      [1, 2, 3] (Sorted)
                    </span>
                  </div>
                </div>

                {/* Properties & Structural Anatomy */}
                <div className="col-span-12 lg:col-span-7 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                          <span>{selectedTree.code}: {selectedTree.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                            {selectedTree.structureCategory}
                          </span>
                        </h3>
                        <p className="text-xs text-neutral-400 mt-1">{selectedTree.shortDesc}</p>
                      </div>

                      {/* Tree Rotation Actions */}
                      <div className="flex items-center gap-2">
                        {selectedTree.tamariNeighbors.rightRotationTarget && (
                          <button
                            onClick={() => setSelectedTreeId(selectedTree.tamariNeighbors.rightRotationTarget!)}
                            className="px-2.5 py-1 text-[10px] font-mono font-bold bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-lg border border-neutral-700 flex items-center gap-1 transition-all"
                            title="Perform Right Tree Rotation"
                          >
                            <RotateCcw className="w-3 h-3 text-cyan-400" />
                            <span>Right Rot → T{selectedTree.tamariNeighbors.rightRotationTarget}</span>
                          </button>
                        )}
                        {selectedTree.tamariNeighbors.leftRotationTarget && (
                          <button
                            onClick={() => setSelectedTreeId(selectedTree.tamariNeighbors.leftRotationTarget!)}
                            className="px-2.5 py-1 text-[10px] font-mono font-bold bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-lg border border-neutral-700 flex items-center gap-1 transition-all"
                            title="Perform Left Tree Rotation"
                          >
                            <span>Left Rot → T{selectedTree.tamariNeighbors.leftRotationTarget}</span>
                            <RotateCw className="w-3 h-3 text-cyan-400" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Metric Cards Grid */}
                    <div className="grid grid-cols-4 gap-2 mt-4 font-mono text-[10px]">
                      <div className="bg-[#18181b] p-2.5 rounded-xl border border-[#27272a]">
                        <span className="text-neutral-500 block text-[9px] uppercase">Tree Height</span>
                        <span className="text-white font-bold text-sm">{selectedTree.height} Levels</span>
                      </div>
                      <div className="bg-[#18181b] p-2.5 rounded-xl border border-[#27272a]">
                        <span className="text-neutral-500 block text-[9px] uppercase">Dyck Path</span>
                        <span className="text-cyan-400 font-bold text-xs">{selectedTree.dyckWord}</span>
                      </div>
                      <div className="bg-[#18181b] p-2.5 rounded-xl border border-[#27272a]">
                        <span className="text-neutral-500 block text-[9px] uppercase">Parentheses</span>
                        <span className="text-amber-400 font-bold text-xs">{selectedTree.parenthesization}</span>
                      </div>
                      <div className="bg-[#18181b] p-2.5 rounded-xl border border-[#27272a]">
                        <span className="text-neutral-500 block text-[9px] uppercase">Recurrence</span>
                        <span className="text-purple-400 font-bold text-xs">{selectedTree.recurrenceContribution}</span>
                      </div>
                    </div>
                  </div>

                  {/* Traversal Breakdown */}
                  <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a] space-y-2">
                    <div className="text-[10px] font-black uppercase tracking-widest text-neutral-400 flex items-center justify-between">
                      <span>Tree Traversal Sequences</span>
                      <span className="text-neutral-500 font-mono text-[9px]">Keys: &#123;1, 2, 3&#125;</span>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                      <div className="bg-[#121214] p-2 rounded-lg border border-white/5">
                        <span className="text-[9px] text-neutral-500 uppercase block">In-Order (L-Root-R)</span>
                        <span className="text-emerald-400 font-bold tracking-wider">
                          [{selectedTree.traversals.inOrder.join(', ')}]
                        </span>
                      </div>
                      <div className="bg-[#121214] p-2 rounded-lg border border-white/5">
                        <span className="text-[9px] text-neutral-500 uppercase block">Pre-Order (Root-L-R)</span>
                        <span className="text-cyan-400 font-bold tracking-wider">
                          [{selectedTree.traversals.preOrder.join(', ')}]
                        </span>
                      </div>
                      <div className="bg-[#121214] p-2 rounded-lg border border-white/5">
                        <span className="text-[9px] text-neutral-500 uppercase block">Post-Order (L-R-Root)</span>
                        <span className="text-purple-400 font-bold tracking-wider">
                          [{selectedTree.traversals.postOrder.join(', ')}]
                        </span>
                      </div>
                    </div>

                    <div className="text-[10px] text-neutral-400 pt-1 flex items-center justify-between font-mono">
                      <span>Prefix (Polish Notation): <code className="text-cyan-300 font-bold">{selectedTree.polishPrefix}</code></span>
                      <span>Postfix (RPN): <code className="text-purple-300 font-bold">{selectedTree.reversePolishPostfix}</code></span>
                    </div>
                  </div>

                  {/* Export and Code Buttons */}
                  <div className="flex items-center justify-between pt-2 border-t border-[#27272a]">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopy(selectedTree.latexTikz, 'LaTeX TikZ')}
                        className="px-3 py-1.5 text-[10px] font-mono bg-[#18181b] hover:bg-neutral-800 text-neutral-300 rounded-lg border border-[#27272a] flex items-center gap-1.5 transition-all"
                      >
                        {copiedCode === 'LaTeX TikZ' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>Copy LaTeX TikZ</span>
                      </button>
                      <button
                        onClick={() => handleCopy(selectedTree.asciiArt, 'ASCII Art')}
                        className="px-3 py-1.5 text-[10px] font-mono bg-[#18181b] hover:bg-neutral-800 text-neutral-300 rounded-lg border border-[#27272a] flex items-center gap-1.5 transition-all"
                      >
                        {copiedCode === 'ASCII Art' ? <Check className="w-3 h-3 text-emerald-400" /> : <Code className="w-3 h-3" />}
                        <span>Copy ASCII Art</span>
                      </button>
                    </div>

                    <span className="text-[10px] text-neutral-500 font-mono">
                      Associahedron Vertex {selectedTree.id}/5
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 2D STASHEFF ASSOCIAHEDRON (The Tamari Rotation Pentagon K3) */}
          {activeTab === 'associahedron' && (
            <div className="bg-[#121214] border border-[#27272a] rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <Shapes className="w-4 h-4 text-cyan-400" />
                    <span>The Stasheff Associahedron K₃ (Tamari Lattice Pentagon)</span>
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1 max-w-2xl">
                    For 3 vertices (or 4 leaves / 3 binary operations), the associahedron polytope is a 2-dimensional pentagon. 
                    Each of the 5 vertices represents one canonical binary tree, and every connecting edge represents a single elementary 
                    tree rotation (associativity axiom: <code className="text-cyan-300 font-mono font-bold">(a * b) * c ↔ a * (b * c)</code>).
                  </p>
                </div>

                <div className="text-right font-mono text-[10px]">
                  <span className="text-neutral-500 uppercase block">Polytope Dimension</span>
                  <span className="text-cyan-400 font-bold">d = n - 2 = 1 (Edges) / 2D Face</span>
                </div>
              </div>

              {/* Interactive Pentagon SVG Visualizer */}
              <div className="flex flex-col lg:flex-row items-center justify-center gap-8 bg-[#09090b] rounded-2xl border border-white/5 p-8 relative overflow-hidden">
                
                {/* 5-Cycle Pentagon Diagram */}
                <div className="w-96 h-96 relative">
                  <svg viewBox="0 0 400 400" className="w-full h-full">
                    {/* Background Glow */}
                    <circle cx="200" cy="200" r="130" fill="none" stroke="rgba(6, 182, 212, 0.05)" strokeWidth="2" strokeDasharray="4 4" />
                    
                    {/* Pentagon Edges: 5 cycle in Tamari rotation order: T1 - T2 - T4 - T5 - T3 - T1 */}
                    {/* Coordinates for 5 vertices of regular pentagon centered at (200, 200) with radius 135 */}
                    {(() => {
                      const pentagonOrder = [1, 2, 4, 5, 3]; // order around pentagon
                      const points = pentagonOrder.map((treeId, i) => {
                        const angle = (i * (2 * Math.PI / 5)) - (Math.PI / 2); // start at top
                        return {
                          treeId,
                          x: 200 + 130 * Math.cos(angle),
                          y: 200 + 130 * Math.sin(angle)
                        };
                      });

                      return (
                        <>
                          {/* Polygon Fill */}
                          <polygon
                            points={points.map(p => `${p.x},${p.y}`).join(' ')}
                            fill="rgba(6, 182, 212, 0.03)"
                            stroke="#0891b2"
                            strokeWidth="3"
                          />

                          {/* Edge Rotation Arrows */}
                          {points.map((p, i) => {
                            const nextP = points[(i + 1) % points.length];
                            return (
                              <line
                                key={`edge-${i}`}
                                x1={p.x}
                                y1={p.y}
                                x2={nextP.x}
                                y2={nextP.y}
                                stroke="#06b6d4"
                                strokeWidth="3"
                                strokeLinecap="round"
                              />
                            );
                          })}

                          {/* Nodes for each of the 5 Trees */}
                          {points.map((p) => {
                            const tree = CATALAN_TREES.find(t => t.id === p.treeId)!;
                            const isSelected = selectedTreeId === tree.id;

                            return (
                              <g 
                                key={tree.id} 
                                onClick={() => setSelectedTreeId(tree.id)}
                                className="cursor-pointer group"
                              >
                                {isSelected && (
                                  <circle
                                    cx={p.x}
                                    cy={p.y}
                                    r="28"
                                    fill="rgba(6, 182, 212, 0.2)"
                                    className="animate-pulse"
                                  />
                                )}
                                <circle
                                  cx={p.x}
                                  cy={p.y}
                                  r="22"
                                  fill={isSelected ? '#06b6d4' : '#18181b'}
                                  stroke={isSelected ? '#ffffff' : '#3f3f46'}
                                  strokeWidth="2.5"
                                  className="transition-all duration-200 group-hover:stroke-cyan-400 group-hover:scale-105"
                                />
                                <text
                                  x={p.x}
                                  y={p.y - 1}
                                  textAnchor="middle"
                                  fill={isSelected ? '#000000' : '#ffffff'}
                                  fontSize="12"
                                  fontWeight="900"
                                  fontFamily="monospace"
                                >
                                  {tree.code}
                                </text>
                                <text
                                  x={p.x}
                                  y={p.y + 9}
                                  textAnchor="middle"
                                  fill={isSelected ? '#000000' : '#71717a'}
                                  fontSize="7"
                                  fontWeight="bold"
                                  fontFamily="monospace"
                                >
                                  H={tree.height}
                                </text>
                              </g>
                            );
                          })}
                        </>
                      );
                    })()}

                    {/* Center Text */}
                    <text x="200" y="195" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="900" fontFamily="sans-serif">
                      STASHEFF K₃
                    </text>
                    <text x="200" y="210" textAnchor="middle" fill="#06b6d4" fontSize="9" fontWeight="bold" fontFamily="monospace">
                      5-CYCLE ROTATION GRAPH
                    </text>
                  </svg>
                </div>

                {/* Information Card on the Selected Associahedron Vertex */}
                <div className="max-w-md w-full bg-[#18181b] p-6 rounded-2xl border border-[#27272a] space-y-4">
                  <div className="flex items-center justify-between border-b border-[#27272a] pb-3">
                    <div>
                      <span className="text-[9px] font-mono font-bold text-neutral-500 uppercase">Selected Associahedron Node</span>
                      <h4 className="text-base font-black text-white">{selectedTree.code}: {selectedTree.name}</h4>
                    </div>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                      Vertex {selectedTree.id}/5
                    </span>
                  </div>

                  <div className="text-xs text-neutral-300 leading-relaxed">
                    {selectedTree.tamariNeighbors.rotationDesc}
                  </div>

                  {/* Direct Tree Rotation Jump Buttons */}
                  <div className="space-y-2 pt-2">
                    <span className="text-[10px] font-mono uppercase text-neutral-500 block">Available Elementary Rotations:</span>
                    <div className="grid grid-cols-2 gap-2">
                      {selectedTree.tamariNeighbors.leftRotationTarget ? (
                        <button
                          onClick={() => setSelectedTreeId(selectedTree.tamariNeighbors.leftRotationTarget!)}
                          className="p-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-bold flex items-center justify-between transition-all"
                        >
                          <span>Left Rotation</span>
                          <span className="text-white font-black">→ T{selectedTree.tamariNeighbors.leftRotationTarget}</span>
                        </button>
                      ) : (
                        <div className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-600 font-mono text-xs text-center">
                          No Left Rotation (Maximal)
                        </div>
                      )}

                      {selectedTree.tamariNeighbors.rightRotationTarget ? (
                        <button
                          onClick={() => setSelectedTreeId(selectedTree.tamariNeighbors.rightRotationTarget!)}
                          className="p-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 font-mono text-xs font-bold flex items-center justify-between transition-all"
                        >
                          <span>Right Rotation</span>
                          <span className="text-white font-black">→ T{selectedTree.tamariNeighbors.rightRotationTarget}</span>
                        </button>
                      ) : (
                        <div className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-600 font-mono text-xs text-center">
                          No Right Rotation (Minimal)
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#121214] border border-white/5 font-mono text-[10px] text-neutral-400 space-y-1">
                    <div className="flex justify-between">
                      <span>Tamari Lattice Poset:</span>
                      <span className="text-cyan-400">T₁ (Bottom) ≤ T₂ ≤ T₃ ≤ T₄ ≤ T₅ (Top)</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Associated Parenthesization:</span>
                      <span className="text-amber-400 font-bold">{selectedTree.parenthesization}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CATALAN BIJECTIONS (Trees <-> Dyck Paths <-> Parentheses <-> Triangulations) */}
          {activeTab === 'bijections' && (
            <div className="space-y-6">
              <div className="bg-[#121214] border border-[#27272a] rounded-2xl p-6">
                <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <GitBranch className="w-4 h-4 text-cyan-400" />
                  <span>The 5 Canonical Isomorphisms of C₃ = 5</span>
                </h3>
                <p className="text-xs text-neutral-400 mt-1 max-w-3xl">
                  In enumerative combinatorics, Catalan numbers admit more than 66 distinct combinatorial interpretations. 
                  Below are the four classical bijections mapped 1:1 for n = 3: Rooted Binary Trees, Dyck Paths on a 3×3 Grid, 
                  Well-Formed Parentheses Strings, and Convex Polygon Triangulations of a Pentagon (n+2 = 5 vertices).
                </p>

                {/* Master Comparison Table */}
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#27272a] text-[10px] text-neutral-400 uppercase tracking-wider">
                        <th className="py-3 px-4">Index</th>
                        <th className="py-3 px-4">Binary Tree Shape</th>
                        <th className="py-3 px-4">Dyck Path (Length 6)</th>
                        <th className="py-3 px-4">Balanced Parentheses</th>
                        <th className="py-3 px-4">Pentagon Triangulation</th>
                        <th className="py-3 px-4">Pre-Order</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#27272a]/60">
                      {CATALAN_TREES.map((tree) => {
                        const isSelected = selectedTreeId === tree.id;
                        return (
                          <tr
                            key={tree.id}
                            onClick={() => setSelectedTreeId(tree.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? 'bg-cyan-950/30 text-white font-bold' : 'hover:bg-white/5 text-neutral-300'
                            }`}
                          >
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                                isSelected ? 'bg-cyan-500 text-black' : 'bg-neutral-800 text-neutral-400'
                              }`}>
                                {tree.code}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                              <span>{tree.name}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-cyan-400 tracking-widest font-black">{tree.dyckWord}</span>
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-amber-400 font-black">{tree.parenthesization}</span>
                            </td>
                            <td className="py-3 px-4 text-purple-400 font-bold">
                              Chords: {tree.triangulationChords.map(c => `(${c[0]},${c[1]})`).join(' & ')}
                            </td>
                            <td className="py-3 px-4 text-neutral-400">
                              [{tree.traversals.preOrder.join(', ')}]
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Side-by-side Deep Interactive Visualizer for Selected Bijection */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* 1. Dyck Path 2D Grid */}
                <div className="bg-[#121214] border border-[#27272a] rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase">1. Dyck Path (n = 3)</span>
                      <span className="text-[9px] font-mono text-neutral-500">{selectedTree.dyckWord}</span>
                    </div>
                    <p className="text-[11px] text-neutral-400 mb-4">
                      Path from (0,0) to (6,0) using (1,1) up-steps and (1,-1) down-steps, never descending below y = 0.
                    </p>
                  </div>

                  <div className="h-44 bg-[#09090b] rounded-xl border border-white/5 p-3 flex items-center justify-center">
                    <svg viewBox="0 0 180 100" className="w-full h-full">
                      {/* Grid Lines */}
                      {[0, 1, 2, 3].map(y => (
                        <line key={y} x1="10" y1={80 - y * 22} x2="170" y2={80 - y * 22} stroke="#27272a" strokeWidth="0.8" />
                      ))}
                      {/* Baseline y = 0 */}
                      <line x1="10" y1="80" x2="170" y2="80" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="2 2" />
                      <text x="172" y="82" fill="#ef4444" fontSize="6" fontFamily="monospace">y=0</text>

                      {/* Draw Path */}
                      {(() => {
                        let curX = 10;
                        let curY = 80;
                        const points: [number, number][] = [[curX, curY]];
                        selectedTree.dyckSteps.forEach(step => {
                          curX += 26;
                          curY += (step === 'U' ? -22 : 22);
                          points.push([curX, curY]);
                        });

                        const polyPoints = points.map(p => `${p[0]},${p[1]}`).join(' ');

                        return (
                          <>
                            {/* Area fill */}
                            <polygon
                              points={`${points[0][0]},80 ${polyPoints} ${points[points.length - 1][0]},80`}
                              fill="rgba(6, 182, 212, 0.15)"
                            />
                            {/* Line path */}
                            <polyline
                              points={polyPoints}
                              fill="none"
                              stroke="#06b6d4"
                              strokeWidth="3.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            {/* Step points */}
                            {points.map((p, idx) => (
                              <circle key={idx} cx={p[0]} cy={p[1]} r="3" fill="#ffffff" stroke="#0891b2" strokeWidth="1.5" />
                            ))}
                          </>
                        );
                      })()}
                    </svg>
                  </div>
                  <div className="text-[10px] font-mono text-neutral-400 mt-3 text-center">
                    Total Steps: 3 Up (U) + 3 Down (D) = 6
                  </div>
                </div>

                {/* 2. Balanced Parenthesization */}
                <div className="bg-[#121214] border border-[#27272a] rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono font-bold text-amber-400 uppercase">2. Parentheses Pairs</span>
                      <span className="text-[9px] font-mono text-neutral-500">3 Pairs</span>
                    </div>
                    <p className="text-[11px] text-neutral-400 mb-4">
                      3 pairs of matching opening and closing parentheses where prefix brackets never drop below balance.
                    </p>
                  </div>

                  <div className="h-44 bg-[#09090b] rounded-xl border border-white/5 p-4 flex flex-col items-center justify-center space-y-4">
                    <div className="text-xl font-mono font-black text-amber-300 tracking-widest bg-amber-950/30 px-4 py-2 rounded-xl border border-amber-800/40">
                      {selectedTree.dyckWord.split('').map((char, i) => (
                        <span key={i} className={char === 'U' ? 'text-amber-400' : 'text-orange-400'}>
                          {char === 'U' ? '(' : ')'}
                        </span>
                      ))}
                    </div>

                    <div className="text-center font-mono text-xs text-neutral-300">
                      Algebraic Product Form:
                      <div className="text-cyan-400 font-bold mt-1 text-sm">{selectedTree.parenthesization}</div>
                    </div>
                  </div>
                  <div className="text-[10px] font-mono text-neutral-400 mt-3 text-center">
                    Corresponds to binary operator multiplication order
                  </div>
                </div>

                {/* 3. Pentagon Triangulation (n+2 = 5 vertices) */}
                <div className="bg-[#121214] border border-[#27272a] rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono font-bold text-purple-400 uppercase">3. Pentagon Triangulation</span>
                      <span className="text-[9px] font-mono text-neutral-500">n + 2 = 5 Vertices</span>
                    </div>
                    <p className="text-[11px] text-neutral-400 mb-4">
                      Dissection of a regular convex 5-gon into 3 triangles using 2 non-intersecting internal chords.
                    </p>
                  </div>

                  <div className="h-44 bg-[#09090b] rounded-xl border border-white/5 p-2 flex items-center justify-center">
                    <svg viewBox="0 0 160 160" className="w-full h-full">
                      {/* Pentagon vertices */}
                      {(() => {
                        const r = 55;
                        const cx = 80;
                        const cy = 80;
                        const polyPts = [0, 1, 2, 3, 4].map(i => {
                          const a = (i * (2 * Math.PI / 5)) - (Math.PI / 2);
                          return { i, x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
                        });

                        return (
                          <>
                            {/* Outer polygon boundary */}
                            <polygon
                              points={polyPts.map(p => `${p.x},${p.y}`).join(' ')}
                              fill="rgba(168, 85, 247, 0.08)"
                              stroke="#71717a"
                              strokeWidth="2"
                            />

                            {/* Internal Chords */}
                            {selectedTree.triangulationChords.map(([v1, v2], idx) => {
                              const p1 = polyPts[v1];
                              const p2 = polyPts[v2];
                              return (
                                <line
                                  key={idx}
                                  x1={p1.x}
                                  y1={p1.y}
                                  x2={p2.x}
                                  y2={p2.y}
                                  stroke="#c084fc"
                                  strokeWidth="3"
                                  strokeLinecap="round"
                                />
                              );
                            })}

                            {/* Vertices */}
                            {polyPts.map(p => (
                              <g key={p.i}>
                                <circle cx={p.x} cy={p.y} r="6" fill="#a855f7" stroke="#ffffff" strokeWidth="1.5" />
                                <text x={p.x} y={p.y + 3} textAnchor="middle" fill="#000000" fontSize="7" fontWeight="bold">
                                  {p.i}
                                </text>
                              </g>
                            ))}
                          </>
                        );
                      })()}
                    </svg>
                  </div>
                  <div className="text-[10px] font-mono text-neutral-400 mt-3 text-center">
                    Chords: {selectedTree.triangulationChords.map(c => `(${c[0]}, ${c[1]})`).join(' and ')}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 4: INTERACTIVE TRAVERSAL RUNNER */}
          {activeTab === 'traversal' && (
            <div className="bg-[#121214] border border-[#27272a] rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <Play className="w-4 h-4 text-cyan-400" />
                    <span>Tree Traversal Step Engine</span>
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1 max-w-2xl">
                    Step through the node visit sequence for <span className="text-cyan-400 font-bold">{selectedTree.code} ({selectedTree.name})</span>. 
                    Notice that <strong className="text-emerald-400">In-Order</strong> is universally invariant <code className="text-emerald-300 font-mono">[1, 2, 3]</code> for all five trees, confirming the Binary Search Tree property.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {(['inOrder', 'preOrder', 'postOrder'] as const).map(type => (
                    <button
                      key={type}
                      onClick={() => {
                        setTraversalType(type);
                        setTraversalStep(-1);
                        setIsPlayingTraversal(false);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        traversalType === type 
                          ? 'bg-cyan-500 text-black shadow-[0_0_12px_rgba(6,182,212,0.3)]' 
                          : 'bg-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {type === 'inOrder' ? 'In-Order (L-N-R)' : type === 'preOrder' ? 'Pre-Order (N-L-R)' : 'Post-Order (L-R-N)'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Traversal Controls Deck */}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-[#18181b] p-4 rounded-xl border border-[#27272a]">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsPlayingTraversal(!isPlayingTraversal)}
                    className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black font-black text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                  >
                    {isPlayingTraversal ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{isPlayingTraversal ? 'PAUSE' : 'AUTO-PLAY'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsPlayingTraversal(false);
                      setTraversalStep(prev => Math.max(-1, prev - 1));
                    }}
                    disabled={traversalStep <= -1}
                    className="p-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Step Backward"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      setIsPlayingTraversal(false);
                      setTraversalStep(prev => Math.min(2, prev + 1));
                    }}
                    disabled={traversalStep >= 2}
                    className="p-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Step Forward"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      setIsPlayingTraversal(false);
                      setTraversalStep(-1);
                    }}
                    className="p-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl"
                    title="Reset Traversal"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                {/* Traversal Speed Controller */}
                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className="text-neutral-500">Speed:</span>
                  {[
                    { label: 'Slow (1.2s)', val: 1200 },
                    { label: 'Normal (0.8s)', val: 800 },
                    { label: 'Fast (0.4s)', val: 400 }
                  ].map(s => (
                    <button
                      key={s.val}
                      onClick={() => setPlaybackSpeed(s.val)}
                      className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                        playbackSpeed === s.val ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-neutral-500 hover:text-white'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <div className="font-mono text-xs text-neutral-400">
                  Step: <span className="text-cyan-400 font-bold">{traversalStep + 1}</span> / 3
                </div>
              </div>

              {/* Traversal Graphic Simulation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#09090b] p-6 rounded-2xl border border-white/5 items-center">
                
                {/* Tree Visual with Pulsing Active Node */}
                <div className="w-full h-64 flex items-center justify-center relative">
                  <svg viewBox="0 0 100 100" className="w-64 h-64">
                    {/* Edges */}
                    {selectedTree.edges.map((e, idx) => {
                      const fromN = selectedTree.nodes.find(n => n.id === e.from)!;
                      const toN = selectedTree.nodes.find(n => n.id === e.to)!;
                      return (
                        <line
                          key={idx}
                          x1={fromN.x}
                          y1={fromN.y}
                          x2={toN.x}
                          y2={toN.y}
                          stroke="#27272a"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                      );
                    })}

                    {/* Nodes */}
                    {selectedTree.nodes.map((node) => {
                      const isActive = activeHighlightedNodeVal === node.val;
                      const isVisited = currentTraversalArray.indexOf(node.val) <= traversalStep;

                      return (
                        <g key={node.id}>
                          {isActive && (
                            <circle
                              cx={node.x}
                              cy={node.y}
                              r="20"
                              fill="none"
                              stroke="#f59e0b"
                              strokeWidth="3"
                              className="animate-ping"
                            />
                          )}
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r="13"
                            fill={isActive ? '#f59e0b' : isVisited ? '#06b6d4' : '#27272a'}
                            stroke={isActive ? '#fef3c7' : isVisited ? '#a5f3fc' : '#52525b'}
                            strokeWidth="3"
                            className="transition-colors duration-300 drop-shadow-[0_0_10px_rgba(6,182,212,0.4)]"
                          />
                          <text
                            x={node.x}
                            y={node.y + 4.5}
                            textAnchor="middle"
                            fill={isActive ? '#000000' : isVisited ? '#000000' : '#ffffff'}
                            fontSize="12"
                            fontWeight="900"
                            fontFamily="monospace"
                          >
                            {node.val}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Output Stream Tape */}
                <div className="space-y-4">
                  <span className="text-[10px] font-mono uppercase text-neutral-500 block">Accumulated Output Stream</span>
                  
                  <div className="flex items-center gap-3">
                    {currentTraversalArray.map((val, idx) => {
                      const isReached = idx <= traversalStep;
                      const isCurrent = idx === traversalStep;

                      return (
                        <div
                          key={idx}
                          className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center font-mono transition-all duration-300 ${
                            isCurrent 
                              ? 'bg-amber-500 text-black font-black scale-110 shadow-[0_0_20px_rgba(245,158,11,0.5)]' 
                              : isReached
                              ? 'bg-cyan-500/20 border border-cyan-500 text-cyan-300 font-bold'
                              : 'bg-neutral-900 border border-neutral-800 text-neutral-600'
                          }`}
                        >
                          <span className="text-xl">{isReached ? val : '—'}</span>
                          <span className="text-[9px] mt-0.5 opacity-70">Pos #{idx + 1}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-4 rounded-xl bg-[#18181b] border border-[#27272a] font-mono text-xs text-neutral-300 space-y-1">
                    <div className="text-cyan-400 font-bold">
                      {traversalType === 'inOrder' && 'In-Order Traversal visits: Left Subtree → Current Node → Right Subtree.'}
                      {traversalType === 'preOrder' && 'Pre-Order Traversal visits: Current Node → Left Subtree → Right Subtree.'}
                      {traversalType === 'postOrder' && 'Post-Order Traversal visits: Left Subtree → Right Subtree → Current Node.'}
                    </div>
                    <div className="text-[11px] text-neutral-500">
                      {traversalStep >= 0 
                        ? `Currently visiting Node with Key ${currentTraversalArray[traversalStep]}.` 
                        : 'Press Auto-Play or Step Forward to start traversal visualization.'}
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 5: RECURRENCE MATHEMATICS & CATALAN FORMULA EXPLORER */}
          {activeTab === 'recurrence' && (
            <div className="space-y-6">
              <div className="bg-[#121214] border border-[#27272a] rounded-2xl p-6 space-y-6">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <Sigma className="w-4 h-4 text-cyan-400" />
                    <span>The Catalan Recurrence Relation for Binary Trees</span>
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1 max-w-3xl">
                    Every binary tree of size <code className="text-cyan-300 font-mono font-bold">n</code> consists of 1 designated root vertex, 
                    leaving <code className="text-cyan-300 font-mono font-bold">n - 1</code> remaining vertices partitioned between the left subtree 
                    (of size <code className="text-cyan-300 font-mono">k</code>) and the right subtree (of size <code className="text-cyan-300 font-mono">n - 1 - k</code>).
                  </p>
                </div>

                {/* Recurrence Equation Box */}
                <div className="bg-[#09090b] p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">Segner-Euler Convolution Formula</span>
                    <div className="text-xl md:text-2xl font-mono font-black text-cyan-300 tracking-wider">
                      Cₙ = ∑<sub>k=0</sub><sup>n-1</sup> C<sub>k</sub> · C<sub>n-1-k</sub>
                    </div>
                    <div className="text-xs text-neutral-400">
                      Explicit Closed Form: <code className="text-amber-300 font-bold">Cₙ = (1 / (n + 1)) · (2n choose n) = (2n)! / ((n+1)! · n!)</code>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#18181b] border border-[#27272a] font-mono text-xs space-y-1 text-right">
                    <span className="text-neutral-500 text-[10px] uppercase block">For n = 3 Vertices:</span>
                    <div className="text-cyan-400 font-bold text-sm">
                      C₃ = C₀·C₂ + C₁·C₁ + C₂·C₀
                    </div>
                    <div className="text-white font-black text-base">
                      C₃ = (1×2) + (1×1) + (2×1) = 2 + 1 + 2 = 5
                    </div>
                  </div>
                </div>

                {/* Visual Partition of the 5 Trees according to the Recurrence */}
                <div className="space-y-4">
                  <h4 className="text-xs font-mono font-bold uppercase text-neutral-400 tracking-wider">
                    How the 3 Convolution Terms Partition the 5 Trees:
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    
                    {/* Term 1: C0 * C2 = 2 */}
                    <div className="bg-[#18181b] p-4 rounded-2xl border border-[#27272a] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-purple-400">Term 1: C₀ × C₂ = 2</span>
                        <span className="text-[10px] font-mono bg-purple-500/15 text-purple-300 px-2 py-0.5 rounded">2 Trees</span>
                      </div>
                      <p className="text-[11px] text-neutral-400">
                        Left subtree empty (0 vertices), right subtree has 2 vertices.
                      </p>
                      <div className="flex items-center gap-2 pt-2">
                        {[4, 5].map(id => (
                          <button
                            key={id}
                            onClick={() => {
                              setSelectedTreeId(id);
                              setActiveTab('gallery');
                            }}
                            className="flex-1 py-2 bg-neutral-900 hover:bg-neutral-800 rounded-xl font-mono text-xs font-bold text-white border border-neutral-700 text-center"
                          >
                            T{id} ({CATALAN_TREES[id - 1].name.split(' ')[0]})
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Term 2: C1 * C1 = 1 */}
                    <div className="bg-[#18181b] p-4 rounded-2xl border border-[#27272a] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-emerald-400">Term 2: C₁ × C₁ = 1</span>
                        <span className="text-[10px] font-mono bg-emerald-500/15 text-emerald-300 px-2 py-0.5 rounded">1 Tree</span>
                      </div>
                      <p className="text-[11px] text-neutral-400">
                        Left subtree has 1 vertex, right subtree has 1 vertex (Balanced).
                      </p>
                      <div className="flex items-center gap-2 pt-2">
                        <button
                          onClick={() => {
                            setSelectedTreeId(3);
                            setActiveTab('gallery');
                          }}
                          className="flex-1 py-2 bg-neutral-900 hover:bg-neutral-800 rounded-xl font-mono text-xs font-bold text-emerald-300 border border-emerald-500/30 text-center"
                        >
                          T₃ (Balanced Fork)
                        </button>
                      </div>
                    </div>

                    {/* Term 3: C2 * C0 = 2 */}
                    <div className="bg-[#18181b] p-4 rounded-2xl border border-[#27272a] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-cyan-400">Term 3: C₂ × C₀ = 2</span>
                        <span className="text-[10px] font-mono bg-cyan-500/15 text-cyan-300 px-2 py-0.5 rounded">2 Trees</span>
                      </div>
                      <p className="text-[11px] text-neutral-400">
                        Left subtree has 2 vertices, right subtree empty (0 vertices).
                      </p>
                      <div className="flex items-center gap-2 pt-2">
                        {[1, 2].map(id => (
                          <button
                            key={id}
                            onClick={() => {
                              setSelectedTreeId(id);
                              setActiveTab('gallery');
                            }}
                            className="flex-1 py-2 bg-neutral-900 hover:bg-neutral-800 rounded-xl font-mono text-xs font-bold text-white border border-neutral-700 text-center"
                          >
                            T{id} ({CATALAN_TREES[id - 1].name.split(' ')[0]})
                          </button>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>

                {/* Interactive Catalan Number Table from n = 0 to 7 */}
                <div className="space-y-3 pt-4 border-t border-[#27272a]">
                  <span className="text-[10px] font-mono uppercase text-neutral-500 block">Catalan Sequence Growth (OEIS A000108):</span>
                  <div className="grid grid-cols-8 gap-2 font-mono text-center">
                    {[0, 1, 2, 3, 4, 5, 6, 7].map(n => {
                      const val = catalanNumber(n);
                      const isThree = n === 3;
                      return (
                        <div
                          key={n}
                          className={`p-3 rounded-xl border flex flex-col items-center justify-center ${
                            isThree 
                              ? 'bg-cyan-500 text-black border-cyan-400 font-black shadow-[0_0_15px_rgba(6,182,212,0.4)]' 
                              : 'bg-[#18181b] text-neutral-300 border-[#27272a]'
                          }`}
                        >
                          <span className={`text-[9px] uppercase ${isThree ? 'text-black font-extrabold' : 'text-neutral-500'}`}>n = {n}</span>
                          <span className="text-sm font-bold mt-1">C_{n}</span>
                          <span className="text-xs font-black mt-0.5">{val}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 6: CUSTOM 3-VERTEX TREE BUILDER & CLASSIFIER */}
          {activeTab === 'sandbox' && (
            <div className="bg-[#121214] border border-[#27272a] rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-cyan-400" />
                    <span>3-Vertex Binary Tree Classifier & Classifier Sandbox</span>
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1 max-w-2xl">
                    Configure the root and child branch configuration for vertices &#123;1, 2, 3&#125;. 
                    The classifier verifies whether it forms a valid Binary Search Tree and maps it directly to its canonical Catalan class.
                  </p>
                </div>

                <div className="font-mono text-xs text-neutral-400">
                  Total Valid Combinations: <span className="text-cyan-400 font-bold">5</span>
                </div>
              </div>

              {/* Preset Selector */}
              <div className="flex items-center gap-2 bg-[#18181b] p-3 rounded-xl border border-[#27272a]">
                <span className="text-[10px] font-mono text-neutral-500 uppercase mr-2">Load Preset Tree:</span>
                {CATALAN_TREES.map(tree => (
                  <button
                    key={tree.id}
                    onClick={() => {
                      setSelectedTreeId(tree.id);
                      if (tree.id === 1) {
                        setCustomRoot(3);
                        setCustomLeftChild(2);
                        setCustomRightChild(null);
                      } else if (tree.id === 2) {
                        setCustomRoot(3);
                        setCustomLeftChild(1);
                        setCustomRightChild(null);
                      } else if (tree.id === 3) {
                        setCustomRoot(2);
                        setCustomLeftChild(1);
                        setCustomRightChild(3);
                      } else if (tree.id === 4) {
                        setCustomRoot(1);
                        setCustomLeftChild(null);
                        setCustomRightChild(3);
                      } else if (tree.id === 5) {
                        setCustomRoot(1);
                        setCustomLeftChild(null);
                        setCustomRightChild(2);
                      }
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                      selectedTreeId === tree.id ? 'bg-cyan-500 text-black' : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                    }`}
                  >
                    {tree.code}
                  </button>
                ))}
              </div>

              {/* Dynamic Status / Classification Result */}
              <div className="bg-[#09090b] p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">Classifier Evaluation</span>
                  <div className="text-lg font-black text-white mt-1 flex items-center gap-2">
                    <span className="text-cyan-400">{selectedTree.code}</span>
                    <span>—</span>
                    <span>{selectedTree.name}</span>
                  </div>
                  <div className="text-xs text-neutral-400 mt-1 font-mono">
                    Dyck Word: <span className="text-cyan-300">{selectedTree.dyckWord}</span> | Height: <span className="text-amber-300">{selectedTree.height}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    <span>Valid BST Invariant [1, 2, 3]</span>
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400 text-xs font-mono font-bold">
                    Catalan Class {selectedTree.id} of 5
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Right Information & Quick Reference Sidebar */}
        <div className="w-80 border-l border-[#27272a] bg-[#0c0c0e] p-5 flex flex-col justify-between overflow-y-auto custom-scrollbar shrink-0">
          <div className="space-y-6">
            
            {/* Quick Tree Overview */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Current Tree Anatomy</span>
                <span className="text-[10px] font-mono text-cyan-400 font-bold">{selectedTree.code}</span>
              </div>

              <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a] space-y-3">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-neutral-500">Root Key:</span>
                  <span className="text-white font-bold">{selectedTree.rootKey}</span>
                </div>
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-neutral-500">Tree Height:</span>
                  <span className="text-cyan-400 font-bold">{selectedTree.height} Levels</span>
                </div>
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-neutral-500">Morphology:</span>
                  <span className="text-purple-400 font-bold">{selectedTree.structureCategory}</span>
                </div>
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-neutral-500">Dyck Word:</span>
                  <span className="text-amber-400 font-bold">{selectedTree.dyckWord}</span>
                </div>
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-neutral-500">Recurrence:</span>
                  <span className="text-emerald-400 font-bold">{selectedTree.recurrenceContribution}</span>
                </div>
              </div>
            </div>

            {/* ASCII Preview Card */}
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 block mb-2">ASCII Diagram</span>
              <pre className="bg-[#18181b] p-3 rounded-xl border border-[#27272a] font-mono text-xs text-cyan-300 leading-snug overflow-x-auto">
                {selectedTree.asciiArt}
              </pre>
            </div>

            {/* Theoretical Reference Box */}
            <div className="bg-cyan-950/20 border border-cyan-800/40 p-4 rounded-xl space-y-2">
              <div className="flex items-center gap-1.5 text-cyan-400 text-xs font-bold font-mono uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Stanley Catalan Fact</span>
              </div>
              <p className="text-[11px] text-neutral-300 leading-relaxed">
                Richard P. Stanley cataloged 66 distinct combinatorial structures enumerated by Catalan numbers in <em>Enumerative Combinatorics</em> (Vol. 2). 
                For n = 3, each of the 5 binary trees bijectively corresponds to a valid triangulation of a pentagon and a Dyck mountain walk.
              </p>
            </div>

          </div>

          {/* Quick Footer Links */}
          <div className="pt-4 border-t border-[#27272a] text-[10px] text-neutral-500 font-mono flex items-center justify-between">
            <span>OEIS A000108</span>
            <span>C₃ = 5 TREES</span>
          </div>
        </div>

      </div>

    </div>
  );
}
