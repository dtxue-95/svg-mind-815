# React SVG 思维导图组件

一个使用 React, TypeScript 和 SVG 构建的交互式思维导图组件。它允许用户以可视化方式创建、组织和编辑层级化的思想节点。

## 核心功能

- **节点操作**:
    - **添加节点**: 添加子节点和同级节点。
    - **删除节点**: 删除指定节点及其所有后代节点。
    - **编辑文本**: 双击节点即可编辑其文本内容。
    - **移动节点**:
        - **自由拖拽**: 在非只读模式下，通过拖拽自由移动节点位置（需开启 `isDraggable`）。
        - **严格拖拽 (`enableStrictDrag`)**: 启用后，可根据预设规则（如“测试点”拖到“模块”下，“用例”拖到“测试点”下，“步骤”拖到“用例”下）拖拽节点以更改其父节点。
        - **同级排序 (`enableNodeReorder`)**: 启用后，可以通过拖拽对“模块”、“测试点”、“用例”和“步骤”类型的同级节点进行排序。其中，“步骤”节点不能被移动到“前置条件”节点之前。
    - **键盘快捷键**: 支持使用 `Tab` 键创建子节点，`Enter` 键创建同级节点，`Backspace` 或 `Delete` 键删除节点。
- **视图控制**:
    - **缩放**: 通过鼠标滚轮或工具栏按钮进行画布的放大和缩小。
    - **平移**: 按住画布空白处拖动即可平移。
    - **适应视图**: 自动调整缩放和平移，使所有可见节点完整显示在画布内。
    - **视图居中**: 将视图聚焦到选定节点或根节点。
    - **全屏模式**: 切换全屏/退出全屏。
    - **键盘快捷键**: 支持使用 `Cmd/Ctrl` + `+/-` 进行缩放，`Cmd/Ctrl` + `F` 打开/关闭搜索。
- **小地图 (Minimap)**:
    - **概览视图**: 在右下角显示整个思维导图的微缩预览。
    - **视口导航**: 当前可见区域会以高亮矩形显示，可拖拽该矩形来平移主画布。
    - **快速跳转**: 点击小地图上的任意位置，可将主视图立即移动到该区域。
- **历史记录**:
    - **撤销/重做**: 支持无限次撤销和重做操作，并支持 `Cmd/Ctrl` + `Z` 进行撤销，`Cmd/Ctrl` + `Y` (Windows) 或 `Cmd/Ctrl` + `Shift` + `Z` (Mac) 进行重做。
- **布局与结构**:
    - **自动布局**: 一键整理所有节点，使其排列整齐。
    - **折叠/展开**:
        - 单个节点：点击节点右侧的 +/- 按钮可以折叠或展开其子节点。
        - 所有节点：通过画布上下文菜单可以一键展开或收起所有节点。
- **节点属性**:
    - **修改类型**: 对于 “新分支主题” (GENERAL) 类型的节点，可以通过上下文菜单修改其类型。
    - **修改优先级**: 对特定类型的节点，可以通过上下文菜单添加或修改其优先级（P0-P3）。
    - **用例标签**: 若 `caseNode` 类型的节点在原始数据中包含 `functionTestCaseDTO`, `apiTestCaseDTO`, 或 `uiTestCaseDTO`，则会自动显示“功能”、“接口”、“UI”标签。
- **交互模式**:
    - **只读模式**: 在此模式下，禁止所有编辑操作，仅可进行视图控制。
    - **编辑模式**: 开放所有编辑功能。
- **搜索功能**:
    - **文本搜索**: 实时搜索包含特定文本的节点。
    - **结果导航**: 在多个搜索结果之间快速跳转。
- **高级功能**:
    - **保存**: 提供顶部工具栏保存按钮和外部 `save()` API，方便将当前数据导出。
    - **执行用例**: 为“用例”节点提供“执行用例”的上下文菜单选项和外部 `executeUseCase()` API，并通过回调函数返回详细信息。在只读模式下，此功能依然可用（可通过 prop 关闭）。
    - **严格模式 (`strictMode`)**: 强制执行特定的节点层级规则，例如“步骤”节点下只能有一个“预期结果”子节点。
    - **上下文菜单**: 右键单击节点或画布空白处，可打开功能丰富的上下文菜单。
    - **AI 标签**: 可为特定节点显示 "AI" 标识。
    - **高度可定制**: 工具栏按钮、上下文菜单可见性、画布背景等均可通过 Props 进行配置。
    - **自定义面板 (`Panel`)**: 允许在画布上渲染自定义的 UI 组件，例如图例、控件等。

---

## 快速上手

首先，确保你的项目中已安装 React 和 ReactDOM。然后，你可以像下面这样使用 `MindMap` 组件。

```jsx
import React, { useRef } from 'react';
import ReactDOM from 'react-dom/client';
import App, { AppRef, Panel, MindMapNodeData } from './App'; // 假设 App.tsx 是思维导图的主组件
import './styles.css';

// 初始数据结构
const myInitialData = {
    id: 1,
    uuid: "root-uuid-1",
    name: "我的项目",
    nodeType: "rootNode",
    childNodeList: [
        {
            id: 2,
            uuid: "case-uuid-1",
            name: "登录功能测试",
            nodeType: "caseNode",
            priorityLevel: "0",
            functionTestCaseDTO: { "desc": "这是一个功能测试" }
        }
    ]
};

const handleDataChange = (changeInfo) => {
    console.log("Mind Map Data Changed:", changeInfo.operationType, changeInfo);
};

const handleSave = (saveInfo) => {
    console.log("Data saved from UI button:", saveInfo.operationType, saveInfo.currentRawData);
    // 在这里处理保存逻辑
};

const handleExecute = (executeInfo) => {
    console.log("Use Case Executed:", executeInfo.operationType, executeInfo.currentNode);
    // 在这里处理用例执行逻辑
};

const getNodeColor = (node: MindMapNodeData) => {
  if (node.nodeType === 'MODULE') {
    return 'hsl(204, 100%, 95%)'; // Very light blue for modules
  }
  if (node.priorityLevel === 'P0') {
    return 'hsl(0, 100%, 95%)'; // Very light red for high priority
  }
  return null; // Default color for others
};


function MainComponent() {
    const mindMapRef = useRef<AppRef>(null);

    const handleApiSave = () => {
        if (mindMapRef.current) {
            const saveData = mindMapRef.current.save();
            console.log("Data fetched via API:", saveData.currentRawData);
        }
    };

    const handleApiExecute = () => {
        if (mindMapRef.current) {
            // 用一个已知的用例UUID来触发
            mindMapRef.current.executeUseCase("case-uuid-1");
        }
    };

    return (
        <div style={{width: '100%', height: '100%'}}>
            {/* 外部操作按钮示例 */}
            <button onClick={handleApiSave} style={{ position: 'absolute', top: 5, left: 5, zIndex: 100 }}>
                Save via API
            </button>
            <button onClick={handleApiExecute} style={{ position: 'absolute', top: 35, left: 5, zIndex: 100 }}>
                Execute via API
            </button>
            <App
              ref={mindMapRef}
              initialData={myInitialData}
              onDataChange={handleDataChange}
              onSave={handleSave}
              onExecuteUseCase={handleExecute}
              isDraggable={false}
              enableStrictDrag={true}
              enableNodeReorder={true}
              canvasBackgroundColor="#eef2f7"
              showBackgroundDots={false}
              showMinimap={true}
              getNodeBackgroundColor={getNodeColor}
            >
              <Panel position="top-left">
                <div style={{padding: '10px', background: 'white', borderRadius: '8px', border: '1px solid #ddd'}}>
                    <h3>这是一个自定义面板</h3>
                    <p>你可以在这里放置任何内容。</p>
                </div>
              </Panel>
            </App>
        </div>
    );
}


const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <MainComponent />
  </React.StrictMode>
);
```

---

## API 参考

思维导图组件通过 `App` 组件的 props 进行配置。

### Props

| Prop 名称                  | 类型                                       | 描述                                                                                                                                                             | 默认值                                                   |
| -------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `initialData`              | `RawNode`                                  | 用于初始化思维导图的层级化数据结构。                                                                                                                               | 内置的示例数据                                           |
| `children`                 | `React.ReactNode`                          | 在画布上渲染自定义子组件，通常与 `<Panel>` 组件结合使用。                                                                                                        | `undefined`                                              |
| `onDataChange`             | `(info: DataChangeInfo) => void`           | 当思维导图数据发生任何变更（如增、删、改、布局等）时触发的回调函数。这是与外部状态同步的关键。                                                                   | `(info) => console.log(...)`                             |
| `onSave`                   | `(info: DataChangeInfo) => void`           | 当用户点击工具栏中的“保存”按钮时触发的回调函数。                                                                                                                 | `undefined`                                              |
| `onExecuteUseCase`         | `(info: DataChangeInfo) => void`           | 当用户通过上下文菜单或 API 执行用例时触发的回调函数。                                                                                                            | `undefined`                                              |
| `getNodeBackgroundColor`   | `(node: MindMapNodeData) => string`        | 一个回调函数，接收每个节点的数据并返回一个 CSS 颜色字符串作为节点背景色。返回 `null` 或 `undefined` 使用默认颜色。                                                  | `undefined`                                              |
| `isDraggable`              | `boolean`                                  | 是否允许用户通过拖拽自由移动节点位置。**注意**：此功能在只读模式下或 `enableStrictDrag`/`enableNodeReorder` 模式下无效。                                         | `false`                                                  |
| `enableStrictDrag`         | `boolean`                                  | 是否启用严格拖拽模式。在此模式下，“测试点”只能拖拽到“模块”下，“用例”只能拖拽到“测试点”下，“步骤”只能拖拽到“用例”下，实现父节点更换。                                  | `true`                                                   |
| `enableNodeReorder`        | `boolean`                                  | 是否允许通过拖拽来对同级节点进行排序。可排序的节点类型包括“模块”、“测试点”、“用例”和“步骤”。**注意**：“步骤”节点不能被排序到“前置条件”节点之前。                            | `true`                                                   |
| `enableUseCaseExecution`   | `boolean`                                  | 是否启用“执行用例”功能。会同时影响上下文菜单和 `executeUseCase` API 的可用性。                                                                                   | `true`                                                   |
| `enableReadOnlyUseCaseExecution` | `boolean`                            | 在只读模式下，是否允许通过右键单击“用例”节点来执行用例。                                                                                                         | `true`                                                   |
| `strictMode`               | `boolean`                                  | 是否启用严格模式。该模式会根据节点类型强制执行特定的父子关系和同级关系规则。                                                                                       | `true`                                                   |
| `showAITag`                | `boolean`                                  | 是否显示 `generateModeName: 'AI'` 节点的 AI 标识。                                                                                                                   | `true`                                                   |
| `showNodeType`             | `boolean`                                  | 是否在节点上显示其类型标签（如“模块”、“测试点”等）。                                                                                                            | `true`                                                   |
| `showPriority`             | `boolean`                                  | 是否在节点上显示其优先级标签。                                                                                                                                   | `true`                                                   |
| `showMinimap`              | `boolean`                                  | 是否显示右下角的小地图预览。                                                                                                                                     | `true`                                                   |
| `canvasBackgroundColor`    | `string`                                   | 自定义思维导图画布的背景颜色。                                                                                                                                   | `'#f7f7f7'`                                              |
| `showBackgroundDots`       | `boolean`                                  | 是否在画布背景上显示网格点。                                                                                                                                     | `true`                                                   |
| `showTopToolbar`           | `boolean`                                  | 是否显示顶部的操作工具栏。                                                                                                                                       | `true`                                                   |
| `showBottomToolbar`        | `boolean`                                  | 是否显示底部的视图控制工具栏。                                                                                                                                   | `true`                                                   |
| `topToolbarCommands`       | `CommandId[]`                              | 自定义顶部工具栏中显示的按钮及其顺序。                                                                                                                           | `['undo', 'redo', 'separator', 'addSibling', 'addChild', 'delete', 'save', 'closeTop']` |
| `bottomToolbarCommands`    | `CommandId[]`                              | 自定义底部工具栏中显示的按钮及其顺序。                                                                                                                           | `['zoomOut', 'zoomDisplay', 'zoomIn', 'separator', 'toggleReadOnly', 'fitView', 'centerView', 'layout', 'fullscreen', 'search', 'closeBottom']` |
| `showContextMenu`          | `boolean`                                  | 右键单击节点时是否显示上下文菜单。                                                                                                                               | `true`                                                   |
| `showCanvasContextMenu`    | `boolean`                                  | 右键单击画布空白区域时是否显示上下文菜单。                                                                                                                       | `true`                                                   |
| `priorityEditableNodeTypes`| `NodeType[]`                               | 定义了哪些节点类型可以通过上下文菜单编辑其优先级。                                                                                                               | `['MODULE', 'TEST_POINT', 'USE_CASE', 'GENERAL']`        |

### Imperative API (`ref`)

你可以通过 `ref` 访问组件实例上的方法。

```typescript
interface AppRef {
  save: () => DataChangeInfo;
  executeUseCase: (nodeUuid: string) => void;
}
```

- **`save()`**: 调用此方法将返回包含当前思维导图完整数据的 `DataChangeInfo` 对象。
- **`executeUseCase(nodeUuid: string)`**: 调用此方法将触发指定 `uuid` 的用例节点的 `onExecuteUseCase` 回调。如果 `enableUseCaseExecution` 为 `false`，此调用将被忽略。

---

## 其他导出组件

### `<Panel>`

`<Panel>` 组件允许你在思维导图画布的指定位置渲染自定义内容。

#### Props

| Prop       | 类型                  | 描述                                                                                                                                      | 默认值     |
| ---------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `position` | `PanelPosition`       | 面板在画布上的位置。可选值: `'top-left'`, `'top-center'`, `'top-right'`, `'bottom-left'`, `'bottom-center'`, `'bottom-right'`, `'center-left'`, `'center'`, `'center-right'` | **必需**   |
| `children` | `React.ReactNode`     | 面板中要渲染的内容。                                                                                                                      | `undefined`|
| `className`| `string`              | 应用于面板 `div` 的自定义 CSS 类名。                                                                                                      | `undefined`|
| `style`    | `React.CSSProperties` | 应用于面板 `div` 的自定义内联样式。                                                                                                       | `undefined`|

---

## 数据结构

#### `RawNode` (输入/输出数据)

用于初始化或导出思维导图的层级数据对象。

```typescript
interface RawNode {
    id?: number | string;
    uuid?: string;
    name?: string;
    nodeType?: 'rootNode' | 'moduleNode' | 'testPointNode' | 'caseNode' | 'preconditionNode' | 'stepNode' | 'resultNode' | string;
    priorityLevel?: "0" | "1" | "2" | "3";
    childNodeList?: RawNode[];
    generateModeName?: 'AI' | '人工';
    parentId?: number;
    // DTOs for auto-tagging 'caseNode'
    functionTestCaseDTO?: object;
    apiTestCaseDTO?: object;
    uiTestCaseDTO?: object;
}
```

#### `DataChangeInfo` (通过 `onDataChange`, `onSave`, `onExecuteUseCase` 输出)

当数据发生变化或保存时，回调会收到一个包含详细变更信息的对象。

```typescript
interface DataChangeInfo {
  // 操作类型
  operationType: OperationType;
  // 操作发生的时间戳
  timestamp: number;
  // 对本次操作的文字描述
  description: string;

  // --- 数据表示 ---
  // 变更前/当前扁平化数据结构
  previousData: RawCallbackMindMapData;
  currentData: RawCallbackMindMapData;
  // 变更前/当前层级化数据结构
  previousRawData: RawNode;
  currentRawData: RawNode;
  
  // --- 上下文信息 ---
  // 受影响的节点UUID列表
  affectedNodeUuids?: string[];
  // 新增/删除/更新的节点子树列表（层级化）
  addedNodes?: RawNode[];
  deletedNodes?: RawNode[];
  updatedNodes?: RawNode[];
  
  // 当前操作的核心节点（层级化子树）
  currentNode?: RawNode;
  // 当前节点的父节点（仅单个节点，非递归）
  parentNode?: RawNode;
  
  // 从根节点到当前/父节点的路径信息
  uuidChain?: string[];
  uuidChainNodes?: RawNode[];
  parentUuidChain?: string[];
  parentUuidChainNodes?: RawNode[];
}
```

#### `OperationType`

`operationType` 字段用于标识发生了何种类型的变更。

| 值                        | 描述                     |
| ------------------------- | ------------------------ |
| `ADD_NODE`                | 添加了一个新节点         |
| `DELETE_NODE`             | 删除了一个或多个节点     |
| `UPDATE_NODE_TEXT`        | 更新了节点的文本和尺寸   |
| `UPDATE_NODE_TYPE`        | 更新了节点的类型         |
| `UPDATE_NODE_PRIORITY`    | 更新了节点的优先级       |
| `MOVE_NODE`               | 移动了节点位置（自由拖拽或重新父级化） |
| `REORDER_NODE`            | 通过拖拽对同级节点进行了排序 |
| `TOGGLE_NODE_COLLAPSE`    | 展开或折叠了节点         |
| `LAYOUT`                  | 应用了自动布局           |
| `UNDO`                    | 执行了撤销操作           |
| `REDO`                    | 执行了重做操作           |
| `LOAD_DATA`               | 初始数据加载完成         |
| `SELECT_NODE`             | 选中或取消选中了一个节点 |
| `SAVE`                    | 触发了保存操作           |
| `EXECUTE_USE_CASE`        | 触发了用例执行操作       |

### 可定制命令 (`CommandId`)

你可以通过 `topToolbarCommands` 和 `bottomToolbarCommands` props 来自定义工具栏中显示的按钮。

**顶部工具栏可用命令:**

- `undo`: 撤销
- `redo`: 重做
- `separator`: 分隔线
- `addSibling`: 添加同级节点
- `addChild`: 添加子节点
- `delete`: 删除节点
- `save`: 保存
- `closeTop`: 关闭顶部工具栏的按钮

**底部工具栏可用命令:**

- `zoomOut`: 缩小
- `zoomIn`: 放大
- `zoomDisplay`: 显示当前缩放百分比
- `separator`: 分隔线
- `toggleReadOnly`: 切换只读/编辑模式
- `fitView`: 适应视图
- `centerView`: 视图居中
- `layout`: 自动布局
- `fullscreen`: 全屏
- `search`: 搜索
- `closeBottom`: 关闭底部工具栏的按钮

aaaabbbbccc