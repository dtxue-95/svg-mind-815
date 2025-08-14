
import React, { useCallback, useRef, useEffect, useReducer, useMemo } from 'react';
import type { MindMapData, CommandId, MindMapNodeData, NodeType, NodePriority, DataChangeCallback, CanvasTransform } from '../types';
import { MindMapNode } from './MindMapNode';
import { Toolbar } from './Toolbar';
import { BottomToolbar } from './BottomToolbar';
import { Searchbar } from './Searchbar';
import { ToolbarHandle } from './ToolbarHandle';
import { ContextMenu } from './ContextMenu';
import { CanvasContextMenu } from './CanvasContextMenu';
import { Minimap } from './Minimap';
import { generateElbowPath } from '../utils/generateElbowPath';
import { canvasReducer } from '../state/canvasReducer';
import { getInitialCanvasState } from '../state/canvasState';
import { countAllDescendants, findAllDescendantUuids, findAllAncestorUuids } from '../utils/findAllDescendantIds';
import * as viewCommands from './commands/viewCommands';
import { OperationType } from '../types';
import { getNodeChainByUuid } from '../utils/dataChangeUtils';
import { convertDataChangeInfo } from '../utils/callbackDataConverter';
import { HORIZONTAL_SPACING, VERTICAL_SPACING } from '../constants';


interface MindMapCanvasProps {
    mindMapData: MindMapData;
    onAddChildNode: (parentUuid: string) => void;
    onAddSiblingNode: (nodeUuid: string) => void;
    onDeleteNode: (nodeUuid: string) => void;
    onFinishEditing: (nodeUuid: string, name: string, size: { width: number; height: number; }, initialSize: { width: number; height: number; }) => void;
    onUpdateNodePosition: (nodeUuid: string, position: {x: number, y: number}) => void;
    onReparentNode: (nodeUuid: string, newParentUuid: string) => void;
    onReorderNode: (draggedNodeUuid: string, targetSiblingUuid: string, position: 'before' | 'after') => void;
    onLayout: () => void;
    onUpdateNodeSize: (nodeUuid: string, size: { width: number; height: number; }, options?: { layout: boolean; }) => void;
    onToggleCollapse: (nodeUuid: string) => void;
    onExpandNodes: (nodeUuids: string[]) => void;
    onExpandAllNodes: () => void;
    onCollapseAllNodes: () => void;
    onUpdateNodeType: (nodeUuid: string, nodeType: NodeType) => void;
    onUpdateNodePriority: (nodeUuid: string, priorityLevel: NodePriority) => void;
    onSave: () => void;
    showAITag: boolean;
    isDraggable?: boolean;
    enableStrictDrag?: boolean;
    enableNodeReorder?: boolean;
    showNodeType?: boolean;
    showPriority?: boolean;
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
    showTopToolbar: boolean;
    showBottomToolbar: boolean;
    topToolbarCommands: CommandId[];
    bottomToolbarCommands: CommandId[];
    strictMode?: boolean;
    showContextMenu?: boolean;
    showCanvasContextMenu?: boolean;
    priorityEditableNodeTypes: NodeType[];
    onDataChange?: DataChangeCallback;
    onExecuteUseCase?: (nodeUuid: string) => void;
    enableUseCaseExecution?: boolean;
    canvasBackgroundColor?: string;
    showBackgroundDots?: boolean;
    showMinimap?: boolean;
    getNodeBackgroundColor?: (node: MindMapNodeData) => string | null | undefined;
    enableReadOnlyUseCaseExecution?: boolean;
    children?: React.ReactNode;
}

const SvgPath = React.memo(({ d, className }: { d: string, className: string }) => {
    return (
        <path
            d={d}
            fill="none"
            className={className}
        />
    );
});


export const MindMapCanvas: React.FC<MindMapCanvasProps> = ({
    mindMapData, onAddChildNode, onAddSiblingNode, onDeleteNode, onFinishEditing, onUpdateNodePosition, onReparentNode, onReorderNode, onLayout, onUpdateNodeSize, onSave, showAITag, isDraggable = false, enableStrictDrag = false, enableNodeReorder = true, showNodeType, showPriority, onToggleCollapse, onExpandNodes, onExpandAllNodes, onCollapseAllNodes, onUpdateNodeType, onUpdateNodePriority,
    onUndo, onRedo, canUndo, canRedo, showTopToolbar, showBottomToolbar, topToolbarCommands, bottomToolbarCommands, strictMode = false, showContextMenu = true, showCanvasContextMenu = true, priorityEditableNodeTypes, onDataChange, onExecuteUseCase, enableUseCaseExecution, canvasBackgroundColor, showBackgroundDots, showMinimap, getNodeBackgroundColor, enableReadOnlyUseCaseExecution, children
}) => {
    const [canvasState, dispatch] = useReducer(canvasReducer, {
        rootUuid: mindMapData.rootUuid,
        showTopToolbar,
        showBottomToolbar
    }, (args) => getInitialCanvasState(args.rootUuid, {
        showTopToolbar: args.showTopToolbar,
        showBottomToolbar: args.showBottomToolbar
    }));
    // *** NEW: Ref to hold latest state for event handlers to prevent stale closures ***
    const canvasStateRef = useRef(canvasState);
    canvasStateRef.current = canvasState;
    
    const { transform, selectedNodeUuid, dragState, isReadOnly, isBottomToolbarVisible, isTopToolbarVisible, isSearchActive, searchQuery, searchMatches, currentMatchIndex, contextMenu, canvasContextMenu } = canvasState;
    
    const canvasRef = useRef<HTMLDivElement>(null);
    const panStartPos = useRef({ x: 0, y: 0 });

    const visibleNodeUuids = useMemo(() => {
        const visible = new Set<string>();
        if (!mindMapData.rootUuid) return visible;

        const queue: string[] = [mindMapData.rootUuid];
        visible.add(mindMapData.rootUuid);
        
        const nodes = mindMapData.nodes;

        while (queue.length > 0) {
            const nodeUuid = queue.shift()!;
            const node = nodes[nodeUuid];

            if (node && !node.isCollapsed && node.childNodeList) {
                for (const childUuid of node.childNodeList) {
                    if (nodes[childUuid]) {
                        visible.add(childUuid);
                        queue.push(childUuid);
                    }
                }
            }
        }
        return visible;
    }, [mindMapData]);

    const draggedSubtreeUuids = useMemo(() => {
        if (!dragState) {
            return new Set<string>();
        }
        return findAllDescendantUuids(mindMapData, dragState.nodeUuid);
    }, [mindMapData, dragState]);


    const searchbarContainerStyle = useMemo(() => {
        // Toolbar is at top: 20px and is approx 54px high. Its bottom edge is at ~74px.
        const toolbarVisibleTop = 20 + 54 + 10; // toolbar top + height + spacing

        // Toolbar handle is at top: 0 and is 24px high. Its bottom edge is at 24px.
        const toolbarHiddenTop = 24 + 10; // handle height + spacing

        const top = isTopToolbarVisible ? `${toolbarVisibleTop}px` : `${toolbarHiddenTop}px`;
        
        return { top };
    }, [isTopToolbarVisible]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        // Center the initial view
        const { width, height } = canvas.getBoundingClientRect();
        dispatch({ type: 'SET_TRANSFORM', payload: { translateX: width / 8, translateY: height / 2 }});
    }, []);

    const prevSelectedNodeUuidRef = useRef<string | null>(null);
    const prevIsReadOnlyRef = useRef<boolean>(isReadOnly);

    useEffect(() => {
        if (!onDataChange) return;

        const selectionChanged = prevSelectedNodeUuidRef.current !== selectedNodeUuid;
        const switchedToEditMode = prevIsReadOnlyRef.current && !isReadOnly;

        const hasJustBeenSelected = !isReadOnly && selectedNodeUuid && (selectionChanged || switchedToEditMode);
        const hasJustBeenDeselected = !isReadOnly && !selectedNodeUuid && selectionChanged;

        if (hasJustBeenSelected) {
            const selectedNode = mindMapData.nodes[selectedNodeUuid!];
            if (selectedNode) {
                const parentNode = selectedNode.parentUuid ? mindMapData.nodes[selectedNode.parentUuid] : undefined;
                const chain = getNodeChainByUuid(mindMapData, selectedNodeUuid!);
                const info = {
                    operationType: OperationType.SELECT_NODE,
                    timestamp: Date.now(),
                    description: `Selected node '${selectedNode.name}'`,
                    previousData: mindMapData,
                    currentData: mindMapData,
                    affectedNodeUuids: [selectedNodeUuid!],
                    currentNode: selectedNode,
                    parentNode: parentNode,
                    uuidChain: chain.uuids,
                    uuidChainNodes: chain.nodes,
                    parentUuidChain: chain.uuids.slice(0, -1),
                    parentUuidChainNodes: chain.nodes.slice(0, -1),
                };
                onDataChange(convertDataChangeInfo(info));
            }
        } else if (hasJustBeenDeselected) {
            const deselectedNode = mindMapData.nodes[prevSelectedNodeUuidRef.current!];
            const info = {
                operationType: OperationType.SELECT_NODE,
                timestamp: Date.now(),
                description: `Deselected node '${deselectedNode?.name}'`,
                previousData: mindMapData,
                currentData: mindMapData,
                affectedNodeUuids: [],
                currentNode: undefined,
                parentNode: undefined,
                uuidChain: [],
                uuidChainNodes: [],
                parentUuidChain: [],
                parentUuidChainNodes: [],
            };
            onDataChange(convertDataChangeInfo(info));
        }

        prevSelectedNodeUuidRef.current = selectedNodeUuid;
        prevIsReadOnlyRef.current = isReadOnly;
    }, [selectedNodeUuid, isReadOnly, onDataChange, mindMapData]);


    // Effect to center view on the current search match
    useEffect(() => {
        if (isSearchActive && currentMatchIndex !== null && canvasRef.current) {
            const currentNodeUuid = searchMatches[currentMatchIndex];
            if (currentNodeUuid) {
                const newTransform = viewCommands.centerView(
                    mindMapData.nodes,
                    currentNodeUuid,
                    canvasRef.current.getBoundingClientRect(),
                    transform.scale
                );
                dispatch({ type: 'SET_TRANSFORM', payload: newTransform });
            }
        }
    }, [currentMatchIndex, isSearchActive, searchMatches, mindMapData.nodes, transform.scale]);

    // Effect to expand ancestors when search results change
    useEffect(() => {
        if (isSearchActive && searchMatches.length > 0) {
            const ancestorsToExpand = new Set<string>();
            searchMatches.forEach(matchUuid => {
                const ancestors = findAllAncestorUuids(mindMapData, matchUuid);
                ancestors.forEach(ancestorUuid => {
                    const node = mindMapData.nodes[ancestorUuid];
                    if (node && node.isCollapsed) {
                        ancestorsToExpand.add(ancestorUuid);
                    }
                });
            });

            if (ancestorsToExpand.size > 0) {
                onExpandNodes(Array.from(ancestorsToExpand));
            }
        }
    }, [isSearchActive, searchMatches, mindMapData, onExpandNodes]);

    // Effect for keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement;
            // Ignore shortcuts if the user is editing text in an input, textarea, or contenteditable element.
            if (
                target.tagName.toLowerCase() === 'input' ||
                target.tagName.toLowerCase() === 'textarea' ||
                target.isContentEditable
            ) {
                return;
            }

            const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
            const metaOrCtrl = isMac ? e.metaKey : e.ctrlKey;

            // --- Global Shortcuts (Work in Read-Only mode too) ---

            // Search: Cmd/Ctrl + F
            if (metaOrCtrl && e.key.toLowerCase() === 'f') {
                e.preventDefault();
                dispatch({ type: isSearchActive ? 'STOP_SEARCH' : 'START_SEARCH' });
                return; // Consume event
            }
            
            // Zoom In: Cmd/Ctrl + '+' or '='
            if (metaOrCtrl && (e.key === '+' || e.key === '=')) {
                e.preventDefault();
                if (!canvasRef.current) return;
                const rect = canvasRef.current.getBoundingClientRect();
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                dispatch({ type: 'ZOOM', payload: { scaleAmount: 1.2, centerX, centerY } });
                return;
            }

            // Zoom Out: Cmd/Ctrl + '-'
            if (metaOrCtrl && e.key === '-') {
                e.preventDefault();
                if (!canvasRef.current) return;
                const rect = canvasRef.current.getBoundingClientRect();
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                dispatch({ type: 'ZOOM', payload: { scaleAmount: 1 / 1.2, centerX, centerY } });
                return;
            }

            // --- Editing Shortcuts (Require Edit Mode) ---
            if (isReadOnly) {
                return;
            }

            // Undo: Cmd/Ctrl + Z
            if (metaOrCtrl && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                if (e.shiftKey) {
                    onRedo();
                } else {
                    onUndo();
                }
                return;
            }

            // Redo: Cmd/Ctrl + Y (common on Windows)
            if (metaOrCtrl && e.key.toLowerCase() === 'y') {
                e.preventDefault();
                onRedo();
                return;
            }
            
            // If no node is selected, the following shortcuts do nothing.
            if (!selectedNodeUuid) {
                return;
            }

            // Delete Node: Backspace or Delete
            if (e.key === 'Backspace' || e.key === 'Delete') {
                e.preventDefault();
                if (selectedNodeUuid !== mindMapData.rootUuid) {
                    onDeleteNode(selectedNodeUuid);
                    dispatch({ type: 'SELECT_NODE', payload: { nodeUuid: null } });
                }
                return;
            }

            // Add Child Node: Tab
            if (e.key === 'Tab') {
                e.preventDefault();
                onAddChildNode(selectedNodeUuid);
                return;
            }
            
            // Add Sibling Node: Enter
            if (e.key === 'Enter') {
                e.preventDefault();
                if (selectedNodeUuid !== mindMapData.rootUuid) {
                    onAddSiblingNode(selectedNodeUuid);
                }
                return;
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [
        dispatch,
        canvasRef,
        isReadOnly,
        isSearchActive,
        selectedNodeUuid,
        mindMapData.rootUuid,
        onUndo,
        onRedo,
        onAddChildNode,
        onAddSiblingNode,
        onDeleteNode,
    ]);

     const handleCloseContextMenu = useCallback(() => {
        dispatch({ type: 'HIDE_CONTEXT_MENU' });
    }, [dispatch]);
    
     const handleCloseCanvasContextMenu = useCallback(() => {
        dispatch({ type: 'HIDE_CANVAS_CONTEXT_MENU' });
    }, [dispatch]);

    // Effect to close context menu on outside click
    useEffect(() => {
        if (!contextMenu.isVisible && !canvasContextMenu.isVisible) return;

        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (!target.closest('.context-menu')) {
                handleCloseContextMenu();
                handleCloseCanvasContextMenu();
            }
        };

        window.addEventListener('mousedown', handleClickOutside);
        return () => {
            window.removeEventListener('mousedown', handleClickOutside);
        };
    }, [contextMenu.isVisible, canvasContextMenu.isVisible, handleCloseContextMenu, handleCloseCanvasContextMenu]);


    const handleWheel = (e: React.WheelEvent) => {
        e.preventDefault();
        handleCloseContextMenu();
        handleCloseCanvasContextMenu();
        if (!canvasRef.current) return;

        // Use a sensitivity factor for smooth zooming.
        // The scaleAmount is calculated based on the deltaY of the wheel event,
        // which makes it work smoothly with trackpads and high-precision mice.
        const sensitivity = 0.0025;
        const scaleAmount = Math.pow(2, -e.deltaY * sensitivity);

        const rect = canvasRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        dispatch({ type: 'ZOOM', payload: { scaleAmount, centerX: mouseX, centerY: mouseY } });
    };

    const startPanning = useCallback((e: React.MouseEvent) => {
        document.body.classList.add('canvas-interaction-no-select');
        dispatch({ type: 'SET_PANNING', payload: { isPanning: true } });
        panStartPos.current = { x: e.clientX, y: e.clientY };

        const handleMouseMove = (moveEvent: MouseEvent) => {
            const dx = moveEvent.clientX - panStartPos.current.x;
            const dy = moveEvent.clientY - panStartPos.current.y;
            panStartPos.current = { x: moveEvent.clientX, y: moveEvent.clientY };
            dispatch({ type: 'PAN', payload: { dx, dy }});
        };

        const handleMouseUp = () => {
            document.body.classList.remove('canvas-interaction-no-select');
            dispatch({ type: 'SET_PANNING', payload: { isPanning: false } });
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
        
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    }, [dispatch]);

    const handleCanvasContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target !== e.currentTarget) return;

        e.preventDefault();
        e.stopPropagation();

        if (showCanvasContextMenu) {
            dispatch({ type: 'SHOW_CANVAS_CONTEXT_MENU', payload: { x: e.clientX, y: e.clientY } });
        }
    };
    
    const handleCanvasMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target !== e.currentTarget) return;

        // Pan only on left click. Right click is handled by onContextMenu.
        if (e.button !== 0) return;

        handleCloseContextMenu();
        handleCloseCanvasContextMenu();

        // Clear any existing text selection
        window.getSelection()?.removeAllRanges();

        if (selectedNodeUuid) {
            handleSelectNode(null);
        }

        startPanning(e);
    };

    const handleNodeDragStart = useCallback((nodeUuid: string, e: React.MouseEvent) => {
        if (isReadOnly) return;
        
        document.body.classList.add('canvas-interaction-no-select');

        const startPos = { x: e.clientX, y: e.clientY };
        let dragHasStarted = false;
        const DRAG_THRESHOLD = 5; // pixels

        const handleMouseMove = (moveEvent: MouseEvent) => {
            if (!dragHasStarted) {
                const dx = moveEvent.clientX - startPos.x;
                const dy = moveEvent.clientY - startPos.y;
                if (Math.sqrt(dx * dx + dy * dy) < DRAG_THRESHOLD) {
                    return;
                }
                dragHasStarted = true;
                dispatch({ type: 'START_DRAG', payload: { 
                    nodeUuid,
                    mindMapData,
                    config: { enableStrictDrag, enableNodeReorder, isDraggable }
                } });
            }
    
            // --- Drag is active, run the move logic ---
            const currentTransform = canvasStateRef.current.transform;
            const dx = (moveEvent.clientX - startPos.x) / currentTransform.scale;
            const dy = (moveEvent.clientY - startPos.y) / currentTransform.scale;
            
            const clientX = moveEvent.clientX;
            const clientY = moveEvent.clientY;
            const canvasRect = canvasRef.current!.getBoundingClientRect();
            
            // Mouse position relative to the canvas
            const canvasX = clientX - canvasRect.left;
            const canvasY = clientY - canvasRect.top;

            dispatch({
                type: 'DRAG_MOVE',
                payload: {
                    offset: { dx, dy },
                    canvasPosition: { x: canvasX, y: canvasY },
                    allNodes: mindMapData.nodes,
                    visibleNodeUuids,
                },
            });
        };
    
        const handleMouseUp = (upEvent: MouseEvent) => {
            document.body.classList.remove('canvas-interaction-no-select');
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            
            if (dragHasStarted) {
                const { dragState, transform } = canvasStateRef.current;
                
                if (dragState?.dropTarget) {
                    const { nodeUuid: targetUuid, type } = dragState.dropTarget;
                    if (type === 'reparent') {
                        onReparentNode(dragState.nodeUuid, targetUuid);
                    } else if (type === 'reorder-before' || type === 'reorder-after') {
                        onReorderNode(dragState.nodeUuid, targetUuid, type.replace('reorder-', '') as 'before' | 'after');
                    }
                } else if (dragState?.isFreeDrag) {
                    const startNode = mindMapData.nodes[nodeUuid];
                    if (startNode?.position) {
                        const finalDx = (upEvent.clientX - startPos.x) / transform.scale;
                        const finalDy = (upEvent.clientY - startPos.y) / transform.scale;
                        const newPosition = {
                            x: startNode.position.x + finalDx,
                            y: startNode.position.y + finalDy
                        };
                        onUpdateNodePosition(nodeUuid, newPosition);
                    }
                }
                
                dispatch({ type: 'END_DRAG' });
            }
        };
    
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    
    }, [isReadOnly, isDraggable, enableStrictDrag, enableNodeReorder, mindMapData, onUpdateNodePosition, onReparentNode, onReorderNode, visibleNodeUuids]);


    const handleSelectNode = useCallback((nodeUuid: string | null) => {
        if (!isSearchActive) {
            dispatch({ type: 'SELECT_NODE', payload: { nodeUuid } });
        }
    }, [isSearchActive]);

    const handleShowTopToolbar = useCallback(() => {
        dispatch({ type: 'SET_TOP_TOOLBAR_VISIBILITY', payload: { isVisible: true } });
    }, [dispatch]);

    const handleShowBottomToolbar = useCallback(() => {
        dispatch({ type: 'SET_TOOLBAR_VISIBILITY', payload: { isVisible: true } });
    }, [dispatch]);
    
    const handleNodeContextMenu = useCallback((nodeUuid: string, e: React.MouseEvent) => {
        if (!showContextMenu) return;

        // Special case: Allow context menu for use cases in read-only mode if enabled
        if (isReadOnly) {
            const node = mindMapData.nodes[nodeUuid];
            if (enableReadOnlyUseCaseExecution && node && node.nodeType === 'USE_CASE') {
                dispatch({ type: 'SELECT_NODE', payload: { nodeUuid } });
                dispatch({ type: 'SHOW_CONTEXT_MENU', payload: { nodeUuid, x: e.clientX, y: e.clientY, isReadOnlyContext: true } });
            }
            return; // For other nodes in read-only, or if disabled, do nothing.
        }

        // Original logic for edit mode
        dispatch({ type: 'SELECT_NODE', payload: { nodeUuid } });
        dispatch({ type: 'SHOW_CONTEXT_MENU', payload: { nodeUuid, x: e.clientX, y: e.clientY, isReadOnlyContext: false } });
    }, [showContextMenu, dispatch, isReadOnly, enableReadOnlyUseCaseExecution, mindMapData.nodes]);

    const selectedNode: MindMapNodeData | null = selectedNodeUuid ? mindMapData.nodes[selectedNodeUuid] : null;
    const contextMenuNode = contextMenu.nodeUuid ? mindMapData.nodes[contextMenu.nodeUuid] : null;
    
    // --- Canvas Context Menu Handlers & State ---
    const handleFitView = useCallback(() => {
        if (!canvasRef.current) return;
        const visibleNodes: Record<string, MindMapNodeData> = {};
        visibleNodeUuids.forEach(uuid => {
            if (mindMapData.nodes[uuid]) {
                visibleNodes[uuid] = mindMapData.nodes[uuid];
            }
        });

        const newTransform = viewCommands.fitView(
            visibleNodes,
            canvasRef.current.getBoundingClientRect()
        );
        dispatch({ type: 'SET_TRANSFORM', payload: newTransform });
    }, [dispatch, canvasRef, mindMapData.nodes, visibleNodeUuids]);

    const handleCenterView = useCallback(() => {
        if (!canvasRef.current) return;
        const nodeUuidToCenter = selectedNodeUuid || mindMapData.rootUuid;
        const newTransform = viewCommands.centerView(
            mindMapData.nodes,
            nodeUuidToCenter,
            canvasRef.current.getBoundingClientRect(),
            transform.scale
        );
        dispatch({ type: 'SET_TRANSFORM', payload: newTransform });
    }, [dispatch, canvasRef, mindMapData, selectedNodeUuid, transform.scale]);

    const isExpandAllDisabled = useMemo(() => {
        return !Object.values(mindMapData.nodes).some(n => n.isCollapsed);
    }, [mindMapData.nodes]);

    const isCollapseAllDisabled = useMemo(() => {
        return !Object.values(mindMapData.nodes).some(n => n.parentUuid && !n.isCollapsed);
    }, [mindMapData.nodes]);

    const handleMinimapTransformChange = useCallback((newTransform: Partial<CanvasTransform>) => {
        dispatch({ type: 'SET_TRANSFORM', payload: newTransform });
    }, [dispatch]);


    return (
        <div 
            className={`mind-map-canvas ${showBackgroundDots ? 'mind-map-canvas--with-dots' : ''}`}
            ref={canvasRef}
            onWheel={handleWheel}
            onMouseDown={handleCanvasMouseDown}
            onContextMenu={handleCanvasContextMenu}
            style={{ 
                cursor: canvasState.isPanning ? 'grabbing' : 'grab',
                backgroundColor: canvasBackgroundColor
            }}
        >
            {showTopToolbar && (
                isTopToolbarVisible ? (
                    <Toolbar
                        canvasState={canvasState}
                        mindMapData={mindMapData}
                        dispatch={dispatch}
                        onUndo={onUndo}
                        onRedo={onRedo}
                        canUndo={canUndo}
                        canRedo={canRedo}
                        onAddChildNode={onAddChildNode}
                        onAddSiblingNode={onAddSiblingNode}
                        onDeleteNode={onDeleteNode}
                        onSave={onSave}
                        commands={topToolbarCommands}
                        strictMode={strictMode}
                        selectedNode={selectedNode}
                    />
                ) : (
                    <ToolbarHandle position="top" onClick={handleShowTopToolbar} />
                )
            )}

            {isSearchActive && (
                <div className="searchbar-container" style={searchbarContainerStyle}>
                    <Searchbar 
                        dispatch={dispatch}
                        searchQuery={searchQuery}
                        searchMatches={searchMatches}
                        currentMatchIndex={currentMatchIndex}
                        mindMapData={mindMapData}
                    />
                </div>
            )}

            <svg className="mind-map-canvas__svg-layer">
                <g style={{
                    transform: `translate(${transform.translateX}px, ${transform.translateY}px) scale(${transform.scale})`,
                    transition: (canvasState.isPanning || !!dragState) ? 'none' : 'transform 0.3s ease'
                }}>
                    {Object.values(mindMapData.nodes)
                        .filter(node => {
                            if (!node.parentUuid || !mindMapData.nodes[node.parentUuid] || !visibleNodeUuids.has(node.uuid!)) {
                                return false;
                            }
                            // Hide connector from original parent during any drag
                            if (node.uuid === dragState?.nodeUuid) {
                                return false;
                            }
                            return true;
                        })
                        .map(node => {
                            const isDragged = draggedSubtreeUuids.has(node.uuid!);
                            const d = generateElbowPath(mindMapData.nodes[node.parentUuid!], node);
                            const className = `mind-map-canvas__connector ${isDragged ? 'mind-map-canvas__connector--dragging' : ''}`;
                            const dragTransform = isDragged && dragState?.offset ? `translate(${dragState.offset.dx}, ${dragState.offset.dy})` : undefined;

                            if (isDragged) {
                                return (
                                    <g key={`${node.parentUuid}-${node.uuid}`} transform={dragTransform}>
                                        <SvgPath d={d} className={className} />
                                    </g>
                                );
                            }
                            return (
                                <SvgPath key={`${node.parentUuid}-${node.uuid}`} d={d} className={className} />
                            );
                        })}
                    
                    {/* Preview connector for valid reparent drop targets */}
                    {(() => {
                        if (!(dragState?.dropTarget?.type === 'reparent' && dragState.offset)) {
                            return null;
                        }
                        const sourceNodeForPreview = mindMapData.nodes[dragState.dropTarget.nodeUuid];
                        const draggedNode = mindMapData.nodes[dragState.nodeUuid];
                        if (!sourceNodeForPreview || !draggedNode) return null;

                        const targetNodeForPreview = {
                            ...draggedNode,
                            position: {
                                x: (draggedNode.position?.x ?? 0) + dragState.offset.dx,
                                y: (draggedNode.position?.y ?? 0) + dragState.offset.dy,
                            },
                        };

                        return (
                            <SvgPath
                                d={generateElbowPath(sourceNodeForPreview, targetNodeForPreview as MindMapNodeData)}
                                className="mind-map-canvas__connector mind-map-canvas__connector--preview"
                            />
                        );
                    })()}
                    
                    {/* Preview line for valid reorder drop targets */}
                    {dragState?.dropTarget?.type.startsWith('reorder') && (() => {
                        const targetNode = mindMapData.nodes[dragState.dropTarget!.nodeUuid];
                        if (!targetNode || !targetNode.position || typeof targetNode.width === 'undefined' || typeof targetNode.height === 'undefined') return null;

                        const y = dragState.dropTarget!.type === 'reorder-before'
                            ? targetNode.position.y - VERTICAL_SPACING / 4
                            : targetNode.position.y + targetNode.height + VERTICAL_SPACING / 4;
                        
                        const x1 = targetNode.position.x - HORIZONTAL_SPACING / 2;
                        const x2 = targetNode.position.x + targetNode.width + HORIZONTAL_SPACING / 2;
                        
                        return <path d={`M ${x1} ${y} L ${x2} ${y}`} className="mind-map-canvas__reorder-preview-line" />;
                    })()}
                    
                    {Object.values(mindMapData.nodes)
                        .filter(node => visibleNodeUuids.has(node.uuid!))
                        .map((node) => {
                        const isSearchMatch = isSearchActive && searchMatches.includes(node.uuid!);
                        const isCurrentMatch = isSearchMatch && currentMatchIndex !== null && searchMatches[currentMatchIndex] === node.uuid;
                        const descendantCount = node.isCollapsed ? countAllDescendants(mindMapData, node.uuid!) : 0;
                        
                        // --- Drag state related props ---
                        const dropTarget = dragState?.dropTarget;
                        const isNodeDraggable = isDraggable || enableStrictDrag || enableNodeReorder;
                        // A node is a possible target for REPARENTING
                        const isPossibleReparentTarget = dragState?.reparentTargets?.has(node.uuid!) ?? false;
                        // A reparenting drop is valid if we've snapped to this node
                        const isValidDropTarget = dropTarget?.nodeUuid === node.uuid && dropTarget.type === 'reparent';
                        
                        const isDragged = draggedSubtreeUuids.has(node.uuid!);
                        const dragTransform = isDragged && dragState?.offset ? `translate(${dragState.offset.dx}, ${dragState.offset.dy})` : undefined;

                        return (
                         <foreignObject
                            key={node.uuid}
                            x={node.position?.x ?? 0}
                            y={node.position?.y ?? 0}
                            width={node.width ?? 1}
                            height={node.height ?? 1}
                            style={{ pointerEvents: 'none', overflow: 'visible' }}
                            transform={dragTransform}
                            data-dragging={isDragged ? 'true' : 'false'}
                         >
                             <div
                                style={{
                                    width: node.width ?? 1,
                                    height: node.height ?? 1,
                                    pointerEvents: 'all',
                                }}
                                data-dragging={isDragged ? 'true' : 'false'}
                            >
                                <MindMapNode
                                    node={node}
                                    isSelected={selectedNodeUuid === node.uuid}
                                    isBeingDragged={isDragged && !!dragState?.offset}
                                    onSelect={handleSelectNode}
                                    onFinishEditing={onFinishEditing}
                                    onDragStart={handleNodeDragStart}
                                    onReadOnlyPanStart={startPanning}
                                    onUpdateSize={onUpdateNodeSize}
                                    onToggleCollapse={onToggleCollapse}
                                    descendantCount={descendantCount}
                                    showAITag={showAITag}
                                    isReadOnly={isReadOnly}
                                    isDraggable={isNodeDraggable}
                                    isSearchMatch={isSearchMatch}
                                    isCurrentSearchMatch={isCurrentMatch}
                                    searchQuery={searchQuery}
                                    showNodeType={showNodeType}
                                    showPriority={showPriority}
                                    onContextMenu={handleNodeContextMenu}
                                    isPossibleDropTarget={isPossibleReparentTarget}
                                    isValidDropTarget={isValidDropTarget}
                                    isInvalidDropTarget={false}
                                    getNodeBackgroundColor={getNodeBackgroundColor}
                                />
                            </div>
                         </foreignObject>
                        );
                    })}
                </g>
            </svg>

            {children}

            {showMinimap && canvasRef.current && (
                <Minimap 
                    nodes={mindMapData.nodes}
                    canvasTransform={transform}
                    canvasRef={canvasRef}
                    isBottomToolbarVisible={isBottomToolbarVisible}
                    onSetTransform={handleMinimapTransformChange}
                />
            )}
            
            {showBottomToolbar && (
                isBottomToolbarVisible ? (
                    <BottomToolbar
                        dispatch={dispatch}
                        canvasState={canvasState}
                        canvasRef={canvasRef}
                        mindMapData={mindMapData}
                        onLayout={onLayout}
                        commands={bottomToolbarCommands}
                        visibleNodeUuids={visibleNodeUuids}
                    />
                ) : (
                    <ToolbarHandle position="bottom" onClick={handleShowBottomToolbar} />
                )
            )}

            {contextMenu.isVisible && contextMenuNode && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    node={contextMenuNode}
                    onClose={handleCloseContextMenu}
                    onAddChildNode={onAddChildNode}
                    onAddSiblingNode={onAddSiblingNode}
                    onDeleteNode={onDeleteNode}
                    onToggleCollapse={onToggleCollapse}
                    onUpdateNodeType={onUpdateNodeType}
                    onUpdateNodePriority={onUpdateNodePriority}
                    isRoot={contextMenuNode.uuid === mindMapData.rootUuid}
                    isReadOnly={isReadOnly}
                    strictMode={strictMode}
                    priorityEditableNodeTypes={priorityEditableNodeTypes}
                    onExecuteUseCase={onExecuteUseCase}
                    enableUseCaseExecution={enableUseCaseExecution}
                    isReadOnlyContext={contextMenu.isReadOnlyContext}
                />
            )}

            {canvasContextMenu.isVisible && (
                <CanvasContextMenu 
                    x={canvasContextMenu.x}
                    y={canvasContextMenu.y}
                    onClose={handleCloseCanvasContextMenu}
                    onExpandAllNodes={onExpandAllNodes}
                    onCollapseAllNodes={onCollapseAllNodes}
                    onFitView={handleFitView}
                    onCenterView={handleCenterView}
                    isExpandAllDisabled={isExpandAllDisabled}
                    isCollapseAllDisabled={isCollapseAllDisabled}
                    selectedNode={selectedNode}
                    onToggleCollapse={onToggleCollapse}
                />
            )}
        </div>
    );
};
