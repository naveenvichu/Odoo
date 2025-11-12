import { Plugin } from "@html_editor/plugin";
import { childNodes } from "@html_editor/utils/dom_traversal";
import { registry } from "@web/core/registry";

/**
 * @typedef { Object } NodeInfo
 * @property { Node } referenceNode node from this.config.reference
 * @property { Comment } vNode comment node to represent the referenceNode in
 *           another NodeInfo fragment (used to reference childNode position for
 *           the final rendering)
 * @property { DocumentFragment } fragment fragment containing the final
 *           representation of the reference node, and other vNode
 */

export class VDomPlugin extends Plugin {
    static id = "vDomPlugin";
    static shared = ["getNodeInfo", "renderReference"];

    setup() {
        this.referenceToInfo = new WeakMap();
        this.vNodeToInfo = new WeakMap();
    }

    lazyNodeInfoProxyHandler(referenceNode) {
        return {
            set: () => false,
            deleteProperty: () => false,
            get: (target, key, receiver) => {
                if (key === "vNode" && !target.vNode) {
                    target.vNode = this.config.referenceDocument.createComment("");
                    this.vNodeToInfo.set(referenceNode, this.referenceToInfo.get(referenceNode));
                } else if (key === "fragment" && !target.fragment) {
                    target.fragment = this.config.referenceDocument.createDocumentFragment();
                    const clone = referenceNode.cloneNode();
                    const childNodeList = childNodes(referenceNode);
                    for (const child of childNodeList) {
                        const nodeInfo = this.getNodeInfo(child);
                        clone.appendChild(nodeInfo.vNode);
                    }
                    // Ensure that during the final rendering, if no plugin
                    // ever modified the fragment associated with a reference
                    // node, it contains its clone and references to its
                    // childNodes.
                    target.fragment.appendChild(clone);
                }
                return Reflect.get(target, key, receiver);
            },
        };
    }

    /**
     * Get nodeInfo related to a reference node or its related vNode.
     *
     * @param {Node} node referenceNode or vNode
     * @returns {NodeInfo} nodeInfo
     */
    getNodeInfo(node) {
        let nodeInfo;
        if (this.config.reference.contains(node)) {
            nodeInfo = this.referenceToInfo.get(node);
            if (!nodeInfo) {
                nodeInfo = new Proxy(
                    {
                        referenceNode: node,
                        vNode: undefined,
                        fragment: undefined,
                    },
                    this.lazyNodeInfoProxyHandler(node)
                );
                this.referenceToInfo.set(node, nodeInfo);
            }
        } else {
            nodeInfo = this.vNodeToInfo.get(node);
        }
        if (!nodeInfo) {
            // TODO EGGMAIL: error handling
            throw new Error(
                "The provided node can not be associated with an emailHtmlConversion nodeInfo."
            );
        }
    }

    renderReferenceNode(referenceNode) {
        const nodeInfo = this.getNodeInfo(referenceNode);
        nodeInfo.vNode.replaceWith(nodeInfo.fragment);
        for (const child of childNodes(referenceNode)) {
            this.renderReferenceNode(child);
        }
    }

    renderReference() {
        const referenceInfo = this.getNodeInfo(this.config.reference);
        const template = this.config.referenceDocument.createElement("template");
        template.appendChild(referenceInfo.fragment);
        for (const child of childNodes(referenceInfo.referenceNode)) {
            this.renderReferenceNode(child);
        }
    }
}

registry.category("mail-html-conversion-plugins").add(VDomPlugin.id, VDomPlugin);
