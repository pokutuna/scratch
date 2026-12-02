// 1 本のメッセージの流れを、2 つのレンダラーとインスペクターに配る
//
// MessageProcessor は 1 つだけ作る。surface ができたら、同じ SurfaceModel を
// 公式の Lit レンダラー (<a2ui-surface>) と自作のターミナル風レンダラーの両方に渡す。
// データモデルも 1 つなので、どちらで入力しても両方の表示が変わる。

import "@a2ui/lit";
// Lit の Icon は <i class="material-icons">name</i> を描くだけで、フォントはページ側で読み込む
import "@fontsource/material-icons";
import { MessageProcessor } from "@a2ui/web_core";
import { basicCatalog } from "@a2ui/web_core/catalogs/basic/v1";
import { setMarkdownRenderer } from "@a2ui/web_core/universal";
import { renderMarkdown } from "@a2ui/markdown-it";
import { mountSurface } from "./terminal-renderer.js";

setMarkdownRenderer(renderMarkdown);

export const CATALOG_ID = basicCatalog.id;

/**
 * @param {{
 *   litPane: HTMLElement,
 *   terminalPane: HTMLElement,
 *   onMessage: (direction: "in" | "out", message: object, error?: object) => void,
 *   onAction: (action: object) => void,
 *   onSurfacesChanged: (surfaces: import("@a2ui/web_core").SurfaceModel[]) => void,
 * }} options
 */
export function createStage({
  litPane,
  terminalPane,
  onMessage,
  onAction,
  onSurfacesChanged,
}) {
  let processor;
  /** @type {Map<string, () => void>} */
  const unmounts = new Map();

  const surfaces = () => [...processor.getSurfaces().values()];

  function reset() {
    for (const unmount of unmounts.values()) unmount();
    unmounts.clear();
    processor?.dispose?.();
    litPane.replaceChildren();
    terminalPane.replaceChildren();

    // renderer → agent のメッセージ (action とエラー) はすべて outboundListener に届く
    processor = new MessageProcessor([basicCatalog], undefined, {
      unifiedOutbound: true,
      outboundListener: (message) => {
        onMessage("out", message);
        if (message.action) onAction(message.action);
      },
    });

    processor.onSurfaceCreated((surface) => {
      const lit = document.createElement("a2ui-surface");
      lit.surface = surface;
      const litFrame = document.createElement("section");
      litFrame.className = "lit-surface";
      litFrame.append(lit);
      litPane.append(litFrame);

      const unmountTerminal = mountSurface(surface, terminalPane);
      const sub = surface.dataModel.subscribe("/", () =>
        onSurfacesChanged(surfaces()),
      );
      unmounts.set(surface.id, () => {
        sub.unsubscribe();
        unmountTerminal();
        litFrame.remove();
      });
      onSurfacesChanged(surfaces());
    });

    processor.onSurfaceDeleted((id) => {
      unmounts.get(id)?.();
      unmounts.delete(id);
      onSurfacesChanged(surfaces());
    });

    onSurfacesChanged([]);
  }

  /** agent → renderer のメッセージを 1 つ処理する */
  function receive(message) {
    const errors = processor.processMessagesWithErrors([message]);
    onMessage("in", message, errors[0]?.error);
    onSurfacesChanged(surfaces());
    return errors;
  }

  reset();
  return { reset, receive, surfaces };
}
