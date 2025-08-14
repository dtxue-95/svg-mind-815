import React, { useImperativeHandle, forwardRef, useCallback } from 'react';
import { useMindMap } from './hooks/useMindMap';
import { MindMapCanvas } from './components/MindMapCanvas';
import type { RawNode, CommandId, NodeType, DataChangeCallback, DataChangeInfo, MindMapNodeData } from './types';
import { OperationType } from './types';
import { createInitialMindMap } from './utils/createInitialMindMap';
import { convertDataChangeInfo } from './utils/callbackDataConverter';
import { getNodeChainByUuid } from './utils/dataChangeUtils';

// Export Panel component and types for external use
export { Panel } from './components/Panel';
export type { PanelPosition } from './components/Panel';
export type { RawNode, CommandId, NodeType, DataChangeCallback, DataChangeInfo, MindMapNodeData };


// The raw data is now defined in the App component, or can be passed in as a prop.
const rawInitialDataBuiltin: RawNode = {
    "id": 283,
    "uuid":"99eebc90456741789ee8dae41d3f6359",
    "name": "V2测试",
    "nodeType": "rootNode",
    "childNodeList": [
        {
            "id": 510,
            "uuid":"2ccbc90456741789ee8dae41u5dsa3444",
            "name": "接口用例列表管理模块",
            "generateModeName":"人工",
            "nodeType": "moduleNode",
            "childNodeList": [
                {
                    "id": 736,
                    "parentId": 510,
                    "uuid":"2ccbc90456741789ee8dae41u5dsa3447",
                    "name": "接口导入功能",
                    "nodeType": "testPointNode",
                    "generateModeName":"AI",
                    "childNodeList": [{
                        "id": 2164,
                        "parentId": 736,
                        "uuid":"768bc90456741789ee8dae41u5dsa3447",
                        "name": "成功导入接口数据",
                        "nodeType": "caseNode",
                        "priorityLevel":"0",
                        "functionTestCaseDTO":{
                            "testCaseName":"成功导入接口数据",
                            "testCaseType":"1",
                            "testCaseType_name":"接口用例",
                            "testCaseDesc":"成功导入接口数据",
                            "testCaseStep":"1. 点击导入按钮\n2. 选择接口文档\n3. 点击导入\n4. 查看用例列表",
                            "testCaseExpect":"1. 用例列表中显示导入的接口数据",
                            "testCasePriority":"0",
                            "testCasePriority_name":"P0",
                            "testCaseTagList":[]
                        },
                        "childNodeList": [{
                            "name":"用户已经登录系统，服务可用",
                            "nodeType":"preconditionNode",
                            "uuid":"768bc90456741789ee8qre41u5dsa3447"
                        },{
                            "name":"进入接口导入页面",
                            "nodeType":"stepNode",
                            "uuid":"768bc90123741789ee8qre41u5dsa3448",
                            "childNodeList":[
                                {
                                    "name":"页面正常加载，显示导入按钮",
                                    "nodeType":"resultNode",
                                    "uuid":"768bc9i872741789ee8qre41u5dsa3449"
                                }
                            ],
                            "sortNumber": 1
                        },
                        {
                            "name":"点击导入按钮，弹出导入弹窗",
                            "nodeType":"stepNode",
                            "uuid":"768bc90456741789ee8qre41u5dsa3448",
                            "childNodeList":[
                                {
                                    "name":"弹窗正常显示，包含文件上传区域和导入按钮",
                                    "nodeType":"resultNode",
                                    "uuid":"7iubc98653741789ee8qre41u5dsa3449"
                                }
                            ],
                            "sortNumber": 2
                        }]
                    }],
                },
                {
                    "id": 737,
                    "parentId": 510,
                    "uuid":"2ccbc90456741789ee8dae41u5dsa3448",
                    "name": "类目筛选功能",
                    "generateModeName":"AI",
                    "nodeType": "testPointNode",
                    "childNodeList": [
                        {
                        "id": 2165,
                        "parentId": 737,
                        "uuid":"702bc90456741789ee8dae41u5dsa3447",
                        "name": "按根节点筛选接口",
                        "generateModeName":"AI",
                        "nodeType": "caseNode",
                        "priorityLevel":"1",
                        "functionTestCaseDTO":{
                            "testCaseName":"按根节点筛选接口",
                            "testCaseType":"1",
                            "testCaseType_name":"接口用例",
                            "testCaseDesc":"按根节点筛选接口",
                            "testCaseStep":"1. 点击导入按钮\n2. 选择接口文档\n3. 点击导入\n4. 查看用例列表",
                            "testCaseExpect":"1. 用例列表中显示导入的接口数据",
                            "testCasePriority":"1",
                            "testCasePriority_name":"P1",
                            "testCaseTagList":[]
                        },
                        "apiTestCaseDTO":{
                            "testCaseName":"按根节点筛选接口",
                            "testCaseType":"1",
                            "testCaseType_name":"接口用例",
                            "testCaseDesc":"按根节点筛选接口",
                            "testCaseStep":"1. 点击导入按钮\n2. 选择接口文档\n3. 点击导入\n4. 查看用例列表",
                            "testCaseExpect":"1. 用例列表中显示导入的接口数据",
                            "testCasePriority":"1",
                            "testCasePriority_name":"P1",
                            "testCaseTagList":[]
                        },
                        "uiTestCaseDTO":{
                            "testCaseName":"按根节点筛选接口",
                            "testCaseType":"1",
                            "testCaseType_name":"接口用例",
                            "testCaseDesc":"按根节点筛选接口",
                            "testCaseStep":"1. 点击导入按钮\n2. 选择接口文档\n3. 点击导入\n4. 查看用例列表",
                            "testCaseExpect":"1. 用例列表中显示导入的接口数据",
                            "testCasePriority":"1",
                            "testCasePriority_name":"P1",
                            "testCaseTagList":[]
                        },
                        "childNodeList": [{
                            "name":"系统已经导入多个类目层级的接口数据",
                            "nodeType":"preconditionNode",
                            "uuid":"623bc90456741789ee8qre41u5dsa3447"
                        },{
                            "name":"用户点击根节点",
                            "nodeType":"stepNode",
                            "uuid":"234yc90123741789ee8qre41u5dsa3448",
                            "childNodeList":[
                                {
                                    "name":"根节点显示选中状态",
                                    "nodeType":"resultNode",
                                    "uuid":"oiw8c98653741789ee8qre41u5dsa3449"
                                }
                            ]
                        }]
                    }
                    ],
                },
                {
                    "id": 738,
                    "parentId": 510,
                    "uuid":"2ccbc90456741789ee8dae41u5dsa3449",
                    "name": "接口用例详情功能",
                    "nodeType": "testPointNode",
                    "childNodeList": [],
                },
                {
                    "id": 739,
                    "parentId": 510,
                    "uuid":"2ccbc90456741789ee8dae41u5dsa3450",
                    "name": "用例关联功能",
                    "nodeType": "testPointNode",
                    "childNodeList": [],
                }   
            ],
        },
        {
            "id": 511,
            "uuid":"2ccbc90456741789ee8dae41u5dsa3445",
            "name": "接口用例编辑管理模块",
            "generateModeName":"AI",
            "nodeType": "moduleNode",
            "childNodeList": [],
        },
        {
            "id": 512,
            "uuid":"2ccbc90456741789ee8dae41u5dsa3446",
            "name": "接口用例执行管理模块",
            "generateModeName":"AI",
            "nodeType": "moduleNode",
            "childNodeList": [],
        }
    ]
};



const defaultTopCommands: CommandId[] = ['undo', 'redo', 'separator', 'addSibling', 'addChild', 'delete', 'save', 'closeTop'];
const defaultBottomCommands: CommandId[] = ['zoomOut', 'zoomDisplay', 'zoomIn', 'separator', 'toggleReadOnly', 'fitView', 'centerView', 'layout', 'fullscreen', 'search', 'closeBottom'];
const defaultPriorityEditableNodeTypes: NodeType[] = ['MODULE', 'TEST_POINT', 'USE_CASE', 'GENERAL'];


export interface AppRef {
  save: () => DataChangeInfo;
  executeUseCase: (nodeUuid: string) => void;
}

interface AppProps {
    initialData?: RawNode;
    showAITag?: boolean;
    isDraggable?: boolean;
    enableStrictDrag?: boolean;
    enableNodeReorder?: boolean;
    showNodeType?: boolean;
    showPriority?: boolean;
    showTopToolbar?: boolean;
    showBottomToolbar?: boolean;
    topToolbarCommands?: CommandId[];
    bottomToolbarCommands?: CommandId[];
    strictMode?: boolean;
    showContextMenu?: boolean;
    showCanvasContextMenu?: boolean;
    priorityEditableNodeTypes?: NodeType[];
    onDataChange?: DataChangeCallback;
    onSave?: (info: DataChangeInfo) => void;
    enableUseCaseExecution?: boolean;
    onExecuteUseCase?: (info: DataChangeInfo) => void;
    canvasBackgroundColor?: string;
    showBackgroundDots?: boolean;
    showMinimap?: boolean;
    getNodeBackgroundColor?: (node: MindMapNodeData) => string | null | undefined;
    enableReadOnlyUseCaseExecution?: boolean;
    children?: React.ReactNode;
}

const App = forwardRef<AppRef, AppProps>(({
    initialData = rawInitialDataBuiltin,
    showAITag = true,
    isDraggable = false,
    enableStrictDrag = true,
    enableNodeReorder = true,
    showNodeType = true,
    showPriority = true,
    showTopToolbar = true,
    showBottomToolbar = true,
    topToolbarCommands = defaultTopCommands,
    bottomToolbarCommands = defaultBottomCommands,
    strictMode = true,
    showContextMenu = true,
    showCanvasContextMenu = true,
    priorityEditableNodeTypes = defaultPriorityEditableNodeTypes,
    onDataChange = (info) => { console.log('Mind Map Data Changed:', info); },
    onSave = (info) => { console.log('Mind Map Data Save:', info); },
    enableUseCaseExecution = true,
    onExecuteUseCase = (info) => { console.log('Use Case Executed:', info); },
    canvasBackgroundColor = '#f7f7f7',
    showBackgroundDots = true,
    showMinimap = false,
    getNodeBackgroundColor,
    enableReadOnlyUseCaseExecution = true,
    children,
}, ref) => {
    const [initialMindMap] = React.useState(() => createInitialMindMap(initialData));

    const {
        mindMap,
        addChildNode,
        addSiblingNode,
        deleteNode,
        updateNodePosition,
        reparentNode,
        reorderNode,
        triggerAutoLayout,
        updateNodeSizeAndLayout,
        finishNodeEditing,
        toggleNodeCollapse,
        expandNodes,
        expandAllNodes,
        collapseAllNodes,
        updateNodeType,
        updateNodePriority,
        undo,
        redo,
        canUndo,
        canRedo,
    } = useMindMap(initialMindMap, strictMode, onDataChange);

    const constructSavePayload = useCallback((): DataChangeInfo => {
        const info = {
            operationType: OperationType.SAVE,
            timestamp: Date.now(),
            description: 'Data saved via trigger.',
            // For a save event, previous and current data are the same snapshot.
            previousData: mindMap,
            currentData: mindMap,
            affectedNodeUuids: Object.keys(mindMap.nodes),
        };
        // Use the existing converter to create the full payload
        return convertDataChangeInfo(info);
    }, [mindMap]);

    const handleExecuteUseCase = useCallback((nodeUuid: string) => {
        if (!onExecuteUseCase) return;

        const node = mindMap.nodes[nodeUuid];
        if (!node) return;
        
        const parentNode = node.parentUuid ? mindMap.nodes[node.parentUuid] : undefined;
        const chain = getNodeChainByUuid(mindMap, nodeUuid);

        const info = {
            operationType: OperationType.EXECUTE_USE_CASE,
            timestamp: Date.now(),
            description: `Triggered execution for use case '${node.name}'`,
            previousData: mindMap,
            currentData: mindMap,
            affectedNodeUuids: [nodeUuid],
            currentNode: node,
            parentNode,
            uuidChain: chain.uuids,
            uuidChainNodes: chain.nodes,
            parentUuidChain: chain.uuids.slice(0, -1),
            parentUuidChainNodes: chain.nodes.slice(0, -1),
        };

        onExecuteUseCase(convertDataChangeInfo(info));
    }, [mindMap, onExecuteUseCase]);

    useImperativeHandle(ref, () => ({
        save: () => {
            const saveData = constructSavePayload();
            return saveData;
        },
        executeUseCase: (nodeUuid: string) => {
            if (enableUseCaseExecution) {
                handleExecuteUseCase(nodeUuid);
            } else {
                console.warn('Use case execution is disabled via API props.');
            }
        }
    }), [constructSavePayload, enableUseCaseExecution, handleExecuteUseCase]);

    const handleSaveRequest = () => {
        if (onSave) {
            const saveData = constructSavePayload();
            onSave(saveData);
        }
    };

    return (
        <main>
            <MindMapCanvas
                mindMapData={mindMap}
                onAddChildNode={addChildNode}
                onAddSiblingNode={addSiblingNode}
                onDeleteNode={deleteNode}
                onFinishEditing={finishNodeEditing}
                onUpdateNodePosition={updateNodePosition}
                onReparentNode={reparentNode}
                onReorderNode={reorderNode}
                onLayout={triggerAutoLayout}
                onUpdateNodeSize={updateNodeSizeAndLayout}
                onToggleCollapse={toggleNodeCollapse}
                onExpandNodes={expandNodes}
                onSave={handleSaveRequest}
                showAITag={showAITag}
                isDraggable={isDraggable}
                enableStrictDrag={enableStrictDrag}
                enableNodeReorder={enableNodeReorder}
                showNodeType={showNodeType}
                showPriority={showPriority}
                onUndo={undo}
                onRedo={redo}
                canUndo={canUndo}
                canRedo={canRedo}
                showTopToolbar={showTopToolbar}
                showBottomToolbar={showBottomToolbar}
                topToolbarCommands={topToolbarCommands}
                bottomToolbarCommands={bottomToolbarCommands}
                strictMode={strictMode}
                showContextMenu={showContextMenu}
                showCanvasContextMenu={showCanvasContextMenu}
                onExpandAllNodes={expandAllNodes}
                onCollapseAllNodes={collapseAllNodes}
                onUpdateNodeType={updateNodeType}
                onUpdateNodePriority={updateNodePriority}
                priorityEditableNodeTypes={priorityEditableNodeTypes}
                onDataChange={onDataChange}
                onExecuteUseCase={handleExecuteUseCase}
                enableUseCaseExecution={enableUseCaseExecution}
                canvasBackgroundColor={canvasBackgroundColor}
                showBackgroundDots={showBackgroundDots}
                showMinimap={showMinimap}
                getNodeBackgroundColor={getNodeBackgroundColor}
                enableReadOnlyUseCaseExecution={enableReadOnlyUseCaseExecution}
            >
                {children}
            </MindMapCanvas>
        </main>
    );
});

export default App;