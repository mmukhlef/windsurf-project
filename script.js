class XMLTreeVisualizer {
    constructor() {
        this.currentXML = null;
        this.treeData = null;
        this.selectedNode = null;
        this.currentView = 'tree';
        this.nodeGraph = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        // Auto-load books.xml file
        this.loadBooksXML();
    }

    loadBooksXML() {
        const booksXML = `<?xml version="1.0"?>
<catalog>
   <book id="bk101">
      <author>Gambardella, Matthew</author>
      <title>XML Developer's Guide</title>
      <genre>Computer</genre>
      <price>44.95</price>
      <publish_date>2000-10-01</publish_date>
      <description>An in-depth look at creating applications 
      with XML.</description>
   </book>
   <book id="bk102">
      <author>Ralls, Kim</author>
      <title>Midnight Rain</title>
      <genre>Fantasy</genre>
      <price>5.95</price>
      <publish_date>2000-12-16</publish_date>
      <description>A former architect battles corporate zombies, 
      an evil sorceress, and her own childhood to become queen 
      of the world.</description>
   </book>
   <book id="bk103">
      <author>Corets, Eva</author>
      <title>Maeve Ascendant</title>
      <genre>Fantasy</genre>
      <price>5.95</price>
      <publish_date>2000-11-17</publish_date>
      <description>After the collapse of a nanotechnology 
      society in England, the young survivors lay the 
      foundation for a new society.</description>
   </book>
   <book id="bk104">
      <author>Corets, Eva</author>
      <title>Oberon's Legacy</title>
      <genre>Fantasy</genre>
      <price>5.95</price>
      <publish_date>2001-03-10</publish_date>
      <description>In post-apocalypse England, the mysterious 
      agent known only as Oberon helps to create a new life 
      for the inhabitants of London. Sequel to Maeve 
      Ascendant.</description>
   </book>
   <book id="bk105">
      <author>Corets, Eva</author>
      <title>The Sundered Grail</title>
      <genre>Fantasy</genre>
      <price>5.95</price>
      <publish_date>2001-09-10</publish_date>
      <description>The two daughters of Maeve, half-sisters, 
      battle one another for control of England. Sequel to 
      Oberon's Legacy.</description>
   </book>
   <book id="bk106">
      <author>Randall, Cynthia</author>
      <title>Lover Birds</title>
      <genre>Romance</genre>
      <price>4.95</price>
      <publish_date>2000-09-02</publish_date>
      <description>When Carla meets Paul at an ornithology 
      conference, tempers fly as feathers get ruffled.</description>
   </book>
   <book id="bk107">
      <author>Thurman, Paula</author>
      <title>Splish Splash</title>
      <genre>Romance</genre>
      <price>4.95</price>
      <publish_date>2000-11-02</publish_date>
      <description>A deep sea diver finds true love twenty 
      thousand leagues beneath the sea.</description>
   </book>
   <book id="bk108">
      <author>Knorr, Stefan</author>
      <title>Creepy Crawlies</title>
      <genre>Horror</genre>
      <price>4.95</price>
      <publish_date>2000-12-06</publish_date>
      <description>An anthology of horror stories about roaches,
      centipedes, scorpions  and other insects.</description>
   </book>
   <book id="bk109">
      <author>Kress, Peter</author>
      <title>Paradox Lost</title>
      <genre>Science Fiction</genre>
      <price>6.95</price>
      <publish_date>2000-11-02</publish_date>
      <description>After an inadvertant trip through a Heisenberg
      Uncertainty Device, James Salway discovers the problems 
      of being quantum.</description>
   </book>
   <book id="bk110">
      <author>O'Brien, Tim</author>
      <title>Microsoft .NET: The Programming Bible</title>
      <genre>Computer</genre>
      <price>36.95</price>
      <publish_date>2000-12-09</publish_date>
      <description>Microsoft's .NET initiative is explored in 
      detail in this deep programmer's reference.</description>
   </book>
   <book id="bk111">
      <author>O'Brien, Tim</author>
      <title>MSXML3: A Comprehensive Guide</title>
      <genre>Computer</genre>
      <price>36.95</price>
      <publish_date>2000-12-01</publish_date>
      <description>The Microsoft MSXML3 parser is covered in 
      detail, with attention to XML DOM interfaces, XSLT processing, 
      SAX and more.</description>
   </book>
   <book id="bk112">
      <author>Galos, Mike</author>
      <title>Visual Studio 7: A Comprehensive Guide</title>
      <genre>Computer</genre>
      <price>49.95</price>
      <publish_date>2001-04-16</publish_date>
      <description>Microsoft Visual Studio 7 is explored in depth,
      looking at how Visual Basic, Visual C++, C#, and ASP+ are 
      integrated into a comprehensive development 
      environment.</description>
   </book>
</catalog>`;
        
        try {
            this.currentXML = booksXML;
            this.parseXML(this.currentXML);
            this.updateFileInfo('books.xml (preloaded)');
            // Automatically start in graph mode
            setTimeout(() => this.startGraphMode(), 100);
        } catch (error) {
            console.error('Error loading preloaded XML:', error);
            this.showError('Error loading preloaded XML: ' + error.message);
        }
    }

    startGraphMode() {
        this.currentView = 'graph';
        this.renderTree();
    }

    setupEventListeners() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');

        // File upload events
        uploadArea.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => this.handleFileSelect(e));

        // Drag and drop events
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFile(files[0]);
            }
        });
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            this.handleFile(file);
        }
    }

    handleFile(file) {
        if (!file.name.endsWith('.xml')) {
            this.showError('Please select an XML file');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                this.currentXML = e.target.result;
                this.parseXML(this.currentXML);
                this.updateFileInfo(file.name);
                // Automatically start graph mode when file is uploaded
                this.startGraphMode();
            } catch (error) {
                this.showError('Error parsing XML file: ' + error.message);
            }
        };
        reader.readAsText(file);
    }

    parseXML(xmlString) {
        try {
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlString, 'text/xml');
            
            if (xmlDoc.getElementsByTagName('parsererror').length > 0) {
                throw new Error('Invalid XML format');
            }

            this.treeData = this.xmlToTreeData(xmlDoc.documentElement);
            this.renderTree();
        } catch (error) {
            throw new Error('Failed to parse XML: ' + error.message);
        }
    }

    xmlToTreeData(node) {
        const treeNode = {
            name: node.nodeName,
            type: node.nodeType,
            attributes: {},
            children: [],
            text: '',
            hasChildren: node.childNodes.length > 0
        };

        // Get attributes
        if (node.attributes) {
            for (let i = 0; i < node.attributes.length; i++) {
                const attr = node.attributes[i];
                treeNode.attributes[attr.name] = attr.value;
            }
        }

        // Get text content
        if (node.childNodes.length === 1 && node.childNodes[0].nodeType === Node.TEXT_NODE) {
            treeNode.text = node.textContent.trim();
        }

        // Get children
        for (let i = 0; i < node.childNodes.length; i++) {
            const child = node.childNodes[i];
            if (child.nodeType === Node.ELEMENT_NODE) {
                treeNode.children.push(this.xmlToTreeData(child));
            }
        }

        return treeNode;
    }

    renderTree() {
        const container = document.getElementById('treeContainer');
        
        if (!this.treeData) {
            this.showEmptyState();
            return;
        }

        // Always create full-screen node graph
        container.innerHTML = `
            <div class="node-graph-container" id="nodeGraphContainer">
                <div class="node-graph-toolbar">
                    <button id="zoomIn">Zoom In</button>
                    <button id="zoomOut">Zoom Out</button>
                    <button id="fitToScreen">Fit to Screen</button>
                    <button id="resetView">Reset View</button>
                </div>
                <canvas id="nodeGraphCanvas"></canvas>
                <div class="property-inspector" id="propertyInspector">
                    <div class="inspector-header">
                        <h3>Properties</h3>
                        <button id="closeInspector">×</button>
                    </div>
                    <div class="inspector-content" id="inspectorContent">
                        <p>No node selected</p>
                    </div>
                </div>
            </div>
        `;
        
        // Initialize node graph
        const canvas = document.getElementById('nodeGraphCanvas');
        if (canvas) {
            this.nodeGraph = new XMLNodeGraph(canvas, this.treeData);
            this.setupGraphControls();
        } else {
            console.error('Canvas element not found');
        }
    }

    setupGraphControls() {
        const zoomIn = document.getElementById('zoomIn');
        const zoomOut = document.getElementById('zoomOut');
        const fitToScreen = document.getElementById('fitToScreen');
        const resetView = document.getElementById('resetView');
        const closeInspector = document.getElementById('closeInspector');

        zoomIn.addEventListener('click', () => this.nodeGraph.zoomIn());
        zoomOut.addEventListener('click', () => this.nodeGraph.zoomOut());
        fitToScreen.addEventListener('click', () => this.nodeGraph.fitToScreen());
        resetView.addEventListener('click', () => this.nodeGraph.resetView());
        
        closeInspector.addEventListener('click', () => {
            document.getElementById('propertyInspector').classList.remove('show');
        });

        // Expose globally for testing
        window.nodeGraph = this.nodeGraph;
        window.xmlTreeVisualizer = this;
    }

    switchView(view) {
        this.currentView = view;
        this.renderTree();
    }

    showEmptyState() {
        const container = document.getElementById('treeContainer');
        container.innerHTML = `
            <div class="empty-state" id="emptyState">
                <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p>No XML file loaded</p>
                <p class="subtext">Upload an XML file to see the node graph visualization</p>
            </div>
        `;
        const nodeGraphContainer = document.getElementById('nodeGraphContainer');
        if (nodeGraphContainer) {
            nodeGraphContainer.style.display = 'none';
        }
    }

    showError(message) {
        const container = document.getElementById('treeContainer');
        container.innerHTML = `
            <div class="empty-state">
                <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" style="color: #ef4444;">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p style="color: #ef4444;">Error</p>
                <p class="subtext">${message}</p>
            </div>
        `;
        const nodeGraphContainer = document.getElementById('nodeGraphContainer');
        if (nodeGraphContainer) {
            nodeGraphContainer.style.display = 'none';
        }
    }

    createTreeNode(nodeData, isRoot = false) {
        const nodeElement = document.createElement('div');
        nodeElement.className = 'tree-node';
        nodeElement.dataset.nodeId = this.generateNodeId(nodeData);

        const contentElement = document.createElement('div');
        contentElement.className = 'tree-node-content';

        // Create toggle button
        const toggle = document.createElement('button');
        toggle.className = 'tree-toggle';
        if (!nodeData.hasChildren) {
            toggle.classList.add('no-children');
        } else {
            toggle.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
            `;
        }

        // Create label
        const label = document.createElement('span');
        label.className = 'tree-label';
        label.innerHTML = this.createNodeLabel(nodeData);

        contentElement.appendChild(toggle);
        contentElement.appendChild(label);

        // Add click event for selection
        contentElement.addEventListener('click', (e) => {
            e.stopPropagation();
            this.selectNode(nodeElement);
        });

        // Add toggle event
        if (nodeData.hasChildren) {
            toggle.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleNode(nodeElement, toggle);
            });
        }

        nodeElement.appendChild(contentElement);

        // Create children container
        if (nodeData.children.length > 0) {
            const childrenContainer = document.createElement('div');
            childrenContainer.className = 'tree-children';
            
            nodeData.children.forEach(child => {
                childrenContainer.appendChild(this.createTreeNode(child));
            });
            
            nodeElement.appendChild(childrenContainer);
        }

        return nodeElement;
    }

    createNodeLabel(nodeData) {
        let label = `<span class="tree-tag">&lt;${nodeData.name}</span>`;
        
        // Add attributes
        const attrs = Object.entries(nodeData.attributes);
        if (attrs.length > 0) {
            attrs.forEach(([name, value]) => {
                label += ` <span class="tree-attribute"><span class="tree-attribute-name">${name}</span>="<span class="tree-attribute-value">${this.escapeHtml(value)}"</span>"</span>`;
            });
        }
        
        label += `<span class="tree-tag">&gt;</span>`;
        
        // Add text content if present
        if (nodeData.text) {
            label += `<span class="tree-text">${this.escapeHtml(nodeData.text)}</span>`;
        }
        
        return label;
    }

    toggleNode(nodeElement, toggleButton) {
        const childrenContainer = nodeElement.querySelector('.tree-children');
        if (!childrenContainer) return;

        const isCollapsed = childrenContainer.classList.contains('collapsed');
        
        if (isCollapsed) {
            childrenContainer.classList.remove('collapsed');
            toggleButton.classList.remove('collapsed');
        } else {
            childrenContainer.classList.add('collapsed');
            toggleButton.classList.add('collapsed');
        }
    }

    expandAll() {
        const nodes = document.querySelectorAll('.tree-node');
        nodes.forEach(node => {
            const children = node.querySelector('.tree-children');
            const toggle = node.querySelector('.tree-toggle');
            if (children && toggle) {
                children.classList.remove('collapsed');
                toggle.classList.remove('collapsed');
            }
        });
    }

    collapseAll() {
        const nodes = document.querySelectorAll('.tree-node');
        nodes.forEach(node => {
            const children = node.querySelector('.tree-children');
            const toggle = node.querySelector('.tree-toggle');
            if (children && toggle && !toggle.classList.contains('no-children')) {
                children.classList.add('collapsed');
                toggle.classList.add('collapsed');
            }
        });
    }

    selectNode(nodeElement) {
        // Remove previous selection
        if (this.selectedNode) {
            this.selectedNode.classList.remove('selected');
        }
        
        // Add selection to current node
        nodeElement.classList.add('selected');
        this.selectedNode = nodeElement;
        
        // Add highlight animation
        nodeElement.classList.add('highlighted');
        setTimeout(() => {
            nodeElement.classList.remove('highlighted');
        }, 500);
    }

    reset() {
        this.currentXML = null;
        this.treeData = null;
        this.selectedNode = null;
        this.nodeGraph = null;
        
        document.getElementById('fileInput').value = '';
        const controls = document.getElementById('controls');
        if (controls) {
            controls.style.display = 'none';
        }
        this.showEmptyState();
    }

    showControls() {
        document.getElementById('controls').style.display = 'flex';
    }

    updateFileInfo(fileName) {
        const fileInfo = document.getElementById('fileInfo');
        if (fileInfo) {
            fileInfo.textContent = `Loaded: ${fileName}`;
        }
        console.log(`File loaded: ${fileName}`);
    }

    generateNodeId(nodeData) {
        return `${nodeData.name}_${Object.keys(nodeData.attributes).join('_')}_${nodeData.children.length}`;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

class XMLNodeGraph {
    constructor(canvas, xmlData) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.xmlData = xmlData;
        this.nodes = [];
        this.connections = [];
        this.selectedNode = null;
        this.hoveredNode = null;
        this.isPanning = false;
        this.isDragging = false;
        this.dragNode = null;
        this.didPan = false;
        this.lastMousePos = { x: 0, y: 0 };
        this.panOffset = { x: 0, y: 0 };
        this.zoom = 1;
        this.minZoom = 0.15;
        this.maxZoom = 2.5;
        this.levelWidth = 260;
        this.siblingGap = 26;
        this.padding = 120;
        this.focusMode = false;
        this.focusNode = null;

        this.setupCanvas();
        this.rebuildGraph(true);
        this.setupEventListeners();
    }

    setupCanvas() {
        const resize = () => {
            const container = this.canvas.parentElement;
            this.canvas.width = container.clientWidth;
            this.canvas.height = container.clientHeight;
            if (this.nodes.length > 0) {
                this.resetView();
            } else {
                this.render();
            }
        };

        resize();
        window.addEventListener('resize', resize);
    }

    rebuildFocusGraph() {
        if (!this.focusNode) {
            this.rebuildGraph(true);
            return;
        }

        this.nodes = [];
        this.connections = [];

        // Build subtree starting from focus node as root
        const focusRoot = this.buildNodeTree(this.focusNode.data, null, 0);
        this.computeSubtreeHeights(focusRoot);
        this.assignPositions(focusRoot, 0, 0);
        this.collectGraph(focusRoot);

        // Apply focused viewport
        this.resetView();
    }

    rebuildGraph(shouldFit = false) {
        this.nodes = [];
        this.connections = [];

        const root = this.buildNodeTree(this.xmlData, null, 0);
        this.computeSubtreeHeights(root);
        this.assignPositions(root, 0, 0);
        this.collectGraph(root);

        if (shouldFit) {
            this.resetView();
        } else {
            this.render();
        }
    }

    buildNodeTree(nodeData, parent, depth) {
        const node = {
            id: this.generateNodeId(nodeData, parent),
            data: nodeData,
            parent,
            depth,
            x: 0,
            y: 0,
            width: this.measureNodeWidth(nodeData),
            height: this.measureNodeHeight(nodeData),
            expanded: true,
            children: []
        };

        node.children = (nodeData.children || []).map((child) => this.buildNodeTree(child, node, depth + 1));
        return node;
    }

    measureNodeWidth(nodeData) {
        const attrs = Object.entries(nodeData.attributes || {});
        const attrText = attrs.map(([name, value]) => `${name}="${value}"`).join(' ');
        const longest = Math.max(nodeData.name.length, attrText.length, (nodeData.text || '').slice(0, 40).length);
        return Math.max(110, Math.min(260, 70 + longest * 6));
    }

    measureNodeHeight(nodeData) {
        const hasAttrs = Object.keys(nodeData.attributes || {}).length > 0;
        const hasText = Boolean(nodeData.text);
        let height = 56;
        if (hasAttrs) {
            height += 16;
        }
        if (hasText) {
            height += 18;
        }
        return Math.min(height, 92);
    }

    computeSubtreeHeights(node) {
        if (!node.expanded || node.children.length === 0) {
            node.subtreeHeight = node.height;
            return node.subtreeHeight;
        }

        const childHeights = node.children.map((child) => this.computeSubtreeHeights(child));
        const childrenSpan = childHeights.reduce((sum, height) => sum + height, 0) + this.siblingGap * (node.children.length - 1);
        node.subtreeHeight = Math.max(node.height, childrenSpan);
        return node.subtreeHeight;
    }

    assignPositions(node, top, depth) {
        node.depth = depth;
        node.x = depth * this.levelWidth;
        node.y = top + node.subtreeHeight / 2;

        if (!node.expanded || node.children.length === 0) {
            return;
        }

        const childrenSpan = node.children.reduce((sum, child) => sum + child.subtreeHeight, 0) + this.siblingGap * (node.children.length - 1);
        let cursor = node.y - childrenSpan / 2;

        node.children.forEach((child) => {
            this.assignPositions(child, cursor, depth + 1);
            cursor += child.subtreeHeight + this.siblingGap;
        });
    }

    collectGraph(node) {
        this.nodes.push(node);
        if (!node.expanded) {
            return;
        }

        node.children.forEach((child) => {
            this.connections.push({ from: node, to: child });
            this.collectGraph(child);
        });
    }

    setupEventListeners() {
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('mouseleave', () => this.handleMouseLeave());
        this.canvas.addEventListener('wheel', (e) => this.handleWheel(e), { passive: false });
        this.canvas.addEventListener('dblclick', (e) => this.handleDoubleClick(e));
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        
        // Add keyboard listener for Escape key
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    }

    handleKeyDown(e) {
        // Escape key exits focus mode
        if (e.key === 'Escape' && this.focusMode) {
            this.exitFocusMode();
            e.preventDefault();
        }
    }

    exitFocusMode() {
        this.focusMode = false;
        this.focusNode = null;
        this.selectedNode = null;
        this.rebuildGraph(true);
    }

    getWorldPoint(event) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: (event.clientX - rect.left - this.panOffset.x) / this.zoom,
            y: (event.clientY - rect.top - this.panOffset.y) / this.zoom
        };
    }

    handleMouseDown(e) {
        const point = this.getWorldPoint(e);
        const clickedNode = this.getNodeAt(point.x, point.y);
        
        if (clickedNode) {
            this.isDragging = true;
            this.dragNode = clickedNode;
            this.selectNode(clickedNode);
        } else {
            this.isPanning = true;
            this.didPan = false;
            this.lastMousePos = { x: e.clientX, y: e.clientY };
        }
    }

    handleMouseMove(e) {
        const point = this.getWorldPoint(e);
        const hoveredNode = this.getNodeAt(point.x, point.y);

        if (hoveredNode !== this.hoveredNode) {
            this.hoveredNode = hoveredNode;
            this.canvas.style.cursor = hoveredNode ? 'pointer' : (this.isPanning ? 'grabbing' : 'grab');
            this.render();
        }

        if (this.isDragging && this.dragNode) {
            this.dragNode.x = point.x;
            this.dragNode.y = point.y;
            this.render();
        } else if (!this.isPanning) {
            return;
        }

        if (this.isPanning) {
            const dx = e.clientX - this.lastMousePos.x;
            const dy = e.clientY - this.lastMousePos.y;
            if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
                this.didPan = true;
            }
            this.panOffset.x += dx;
            this.panOffset.y += dy;
            this.lastMousePos = { x: e.clientX, y: e.clientY };
            this.canvas.style.cursor = 'grabbing';
            this.render();
        }
    }

    handleMouseUp() {
        this.isPanning = false;
        this.isDragging = false;
        this.dragNode = null;
        this.canvas.style.cursor = this.hoveredNode ? 'pointer' : 'grab';
    }

    handleMouseLeave() {
        this.isPanning = false;
        this.isDragging = false;
        this.dragNode = null;
        this.hoveredNode = null;
        this.canvas.style.cursor = 'grab';
        this.render();
    }

    handleClick(e) {
        if (this.didPan) {
            this.didPan = false;
            return;
        }

        const point = this.getWorldPoint(e);
        const clickedNode = this.getNodeAt(point.x, point.y);
        if (clickedNode) {
            this.selectNode(clickedNode);
        }
    }

    handleWheel(e) {
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        const screenX = e.clientX - rect.left;
        const screenY = e.clientY - rect.top;
        const worldX = (screenX - this.panOffset.x) / this.zoom;
        const worldY = (screenY - this.panOffset.y) / this.zoom;
        const zoomFactor = e.deltaY > 0 ? 0.92 : 1.08;
        const nextZoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoom * zoomFactor));

        this.zoom = nextZoom;
        this.panOffset.x = screenX - worldX * this.zoom;
        this.panOffset.y = screenY - worldY * this.zoom;
        this.render();
    }

    handleDoubleClick(e) {
        const point = this.getWorldPoint(e);
        const clickedNode = this.getNodeAt(point.x, point.y);
        if (!clickedNode || clickedNode.children.length === 0) {
            return;
        }

        clickedNode.expanded = !clickedNode.expanded;
        this.rebuildGraph(false);
    }

    getNodeAt(x, y) {
        for (let i = this.nodes.length - 1; i >= 0; i -= 1) {
            const node = this.nodes[i];
            if (
                x >= node.x - node.width / 2 &&
                x <= node.x + node.width / 2 &&
                y >= node.y - node.height / 2 &&
                y <= node.y + node.height / 2
            ) {
                return node;
            }
        }
        return null;
    }

    selectNode(node) {
        this.selectedNode = node;
        this.showNodeProperties(node);
        
        // Toggle focus mode when clicking
        if (this.focusNode === node && this.focusMode) {
            // Exit focus mode if clicking the same node
            this.focusMode = false;
            this.focusNode = null;
            this.rebuildGraph(true);
        } else {
            // Enter focus mode for new node
            this.focusMode = true;
            this.focusNode = node;
            this.rebuildFocusGraph();
        }
        
        this.render();
    }

    showNodeProperties(node) {
        const inspector = document.getElementById('propertyInspector');
        const content = document.getElementById('inspectorContent');

        inspector.classList.add('show');

        const attrs = Object.entries(node.data.attributes);
        let html = `
            <div class="node-info">
                <div class="node-info-title">&lt;${node.data.name}&gt;</div>
                <div class="node-info-content">
                    Element with ${node.data.children.length} children and ${attrs.length} attributes
                </div>
            </div>
        `;

        if (attrs.length > 0) {
            html += `
                <div class="property-group">
                    <div class="property-group-title">Attributes</div>
            `;
            attrs.forEach(([name, value]) => {
                html += `
                    <div class="property-item">
                        <span class="property-label">${name}</span>
                        <span class="property-value attribute">"${value}"</span>
                    </div>
                `;
            });
            html += `</div>`;
        }

        if (node.data.text) {
            html += `
                <div class="property-group">
                    <div class="property-group-title">Text Content</div>
                    <div class="property-item">
                        <span class="property-label">Content</span>
                        <span class="property-value text">${node.data.text}</span>
                    </div>
                </div>
            `;
        }

        html += `
            <div class="property-group">
                <div class="property-group-title">Statistics</div>
                <div class="property-item">
                    <span class="property-label">Children</span>
                    <span class="property-value">${node.data.children.length}</span>
                </div>
                <div class="property-item">
                    <span class="property-label">Attributes</span>
                    <span class="property-value">${attrs.length}</span>
                </div>
                <div class="property-item">
                    <span class="property-label">Text Length</span>
                    <span class="property-value">${node.data.text.length} chars</span>
                </div>
            </div>
        `;

        content.innerHTML = html;
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = '#f8f9fa';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Add focus mode indicator
        if (this.focusMode && this.focusNode) {
            this.ctx.save();
            this.ctx.fillStyle = '#dbeafe';
            this.ctx.fillRect(0, 0, this.canvas.width, 40);
            this.ctx.fillStyle = '#1e40af';
            this.ctx.font = '600 14px Segoe UI, Arial, sans-serif';
            this.ctx.textAlign = 'left';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(`Focus: <${this.focusNode.data.name}>`, 20, 20);
            
            // Add exit instructions
            this.ctx.font = '400 12px Segoe UI, Arial, sans-serif';
            this.ctx.fillStyle = '#64748b';
            this.ctx.textAlign = 'right';
            this.ctx.fillText('Press ESC to exit', this.canvas.width - 20, 20);
            this.ctx.restore();
        }

        this.ctx.save();
        this.ctx.translate(this.panOffset.x, this.panOffset.y);
        this.ctx.scale(this.zoom, this.zoom);

        this.drawConnections();
        this.nodes.forEach((node) => this.drawNode(node));

        this.ctx.restore();
    }

    drawConnections() {
        this.ctx.strokeStyle = '#cbd5e1';
        this.ctx.lineWidth = 2;

        this.connections.forEach((conn) => {
            const startX = conn.from.x + conn.from.width / 2;
            const startY = conn.from.y;
            const endX = conn.to.x - conn.to.width / 2;
            const endY = conn.to.y;
            const midX = startX + (endX - startX) * 0.45;

            this.ctx.beginPath();
            this.ctx.moveTo(startX, startY);
            this.ctx.bezierCurveTo(midX, startY, midX, endY, endX, endY);
            this.ctx.stroke();
        });
    }

    drawNode(node) {
        const isSelected = node === this.selectedNode;
        const isHovered = node === this.hoveredNode;
        const isRoot = node.data === this.xmlData;
        const isFocusRoot = this.focusMode && node.data === this.focusNode.data;

        this.roundRect(node.x - node.width / 2, node.y - node.height / 2, node.width, node.height, 10);
        
        // Special styling for focus root
        if (isFocusRoot) {
            this.ctx.fillStyle = '#3b82f6';
            this.ctx.strokeStyle = '#1e40af';
            this.ctx.lineWidth = 3;
        } else {
            this.ctx.fillStyle = isRoot ? '#3b82f6' : isSelected ? '#eff6ff' : '#ffffff';
            this.ctx.strokeStyle = isSelected ? '#2563eb' : isHovered ? '#94a3b8' : '#d1d5db';
            this.ctx.lineWidth = isSelected ? 3 : 1.5;
        }
        this.ctx.fill();
        this.ctx.stroke();

        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillStyle = isFocusRoot || isRoot ? '#ffffff' : '#111827';
        this.ctx.font = '600 12px Segoe UI, Arial, sans-serif';
        this.ctx.fillText(this.truncateText(node.data.name, node.width - 18), node.x, node.y - 12);

        const attrs = Object.entries(node.data.attributes);
        if (attrs.length > 0) {
            const attrText = attrs.map(([name, value]) => `${name}="${value}"`).join(' ');
            this.ctx.font = '10px Segoe UI, Arial, sans-serif';
            this.ctx.fillStyle = isFocusRoot || isRoot ? '#dbeafe' : '#6b7280';
            this.ctx.fillText(this.truncateText(attrText, node.width - 18), node.x, node.y + 4);
        }

        if (node.data.text) {
            this.ctx.font = '10px Segoe UI, Arial, sans-serif';
            this.ctx.fillStyle = isFocusRoot || isRoot ? '#dbeafe' : '#059669';
            this.ctx.fillText(this.truncateText(node.data.text, node.width - 18), node.x, node.y + 20);
        }

        // Enhanced child count indicator
        if (node.data.children.length > 0) {
            this.ctx.fillStyle = node.expanded ? '#f59e0b' : '#ef4444';
            this.ctx.beginPath();
            this.ctx.arc(node.x + node.width / 2 - 12, node.y - node.height / 2 + 12, 8, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = '700 10px Segoe UI, Arial, sans-serif';
            this.ctx.fillText(String(node.data.children.length), node.x + node.width / 2 - 12, node.y - node.height / 2 + 12);
        }
    }

    roundRect(x, y, width, height, radius) {
        this.ctx.beginPath();
        this.ctx.moveTo(x + radius, y);
        this.ctx.lineTo(x + width - radius, y);
        this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        this.ctx.lineTo(x + width, y + height - radius);
        this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        this.ctx.lineTo(x + radius, y + height);
        this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        this.ctx.lineTo(x, y + radius);
        this.ctx.quadraticCurveTo(x, y, x + radius, y);
        this.ctx.closePath();
    }

    truncateText(text, maxWidth) {
        const value = String(text || '');
        if (!value) {
            return '';
        }

        let truncated = value;
        const ellipsis = '...';
        while (this.ctx.measureText(truncated).width > maxWidth && truncated.length > 0) {
            truncated = truncated.slice(0, -1);
        }
        return truncated.length < value.length ? `${truncated}${ellipsis}` : truncated;
    }

    generateNodeId(nodeData, parent) {
        const parentKey = parent ? parent.data.name : 'root';
        return `${parentKey}_${nodeData.name}_${Object.keys(nodeData.attributes).join('_')}_${nodeData.children.length}`;
    }

    getBounds() {
        if (this.nodes.length === 0) {
            return null;
        }

        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;

        this.nodes.forEach((node) => {
            minX = Math.min(minX, node.x - node.width / 2);
            minY = Math.min(minY, node.y - node.height / 2);
            maxX = Math.max(maxX, node.x + node.width / 2);
            maxY = Math.max(maxY, node.y + node.height / 2);
        });

        return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
    }

    getFocusBounds(maxDepth = 2) {
        const focusNodes = this.nodes.filter((node) => node.depth <= maxDepth);
        const source = focusNodes.length > 0 ? focusNodes : this.nodes;

        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;

        source.forEach((node) => {
            minX = Math.min(minX, node.x - node.width / 2);
            minY = Math.min(minY, node.y - node.height / 2);
            maxX = Math.max(maxX, node.x + node.width / 2);
            maxY = Math.max(maxY, node.y + node.height / 2);
        });

        return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
    }

    applyViewport(bounds, minPreferredZoom = this.minZoom) {
        if (!bounds) {
            return;
        }

        const availableWidth = this.canvas.width - this.padding * 2;
        const availableHeight = this.canvas.height - this.padding * 2;
        const scaleX = availableWidth / Math.max(bounds.width, 1);
        const scaleY = availableHeight / Math.max(bounds.height, 1);
        this.zoom = Math.max(minPreferredZoom, Math.min(this.maxZoom, Math.min(scaleX, scaleY)));
        this.panOffset.x = this.padding - bounds.minX * this.zoom;
        this.panOffset.y = this.canvas.height / 2 - (bounds.minY + bounds.height / 2) * this.zoom;
        this.render();
    }

    zoomIn() {
        this.zoom = Math.min(this.maxZoom, this.zoom * 1.15);
        this.render();
    }

    zoomOut() {
        this.zoom = Math.max(this.minZoom, this.zoom * 0.87);
        this.render();
    }

    fitToScreen() {
        this.applyViewport(this.getBounds(), this.minZoom);
    }

    resetView() {
        this.applyViewport(this.getFocusBounds(3), 0.55);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new XMLTreeVisualizer();
});
