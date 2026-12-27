import { EventEmitter } from "events";
import type { EventBus, ModeEvent, SettingsEvent, AuditEvent, EventHandler } from "./bus";
import { registerFeatureLifecycle } from "@/lib/resilience";

export class LocalEventBus implements EventBus {
  private emitter: EventEmitter;
  private readonly lifecycle = registerFeatureLifecycle("event-bus");

  constructor() {
    this.emitter = new EventEmitter();
    this.emitter.setMaxListeners(0);
    this.lifecycle.registerCleanup(() => {
      this.emitter.removeAllListeners();
    });
    this.lifecycle.markReady("initialized");
  }

  emit(channel: string, payload: ModeEvent | SettingsEvent | AuditEvent): void {
    const listeners = this.emitter.listeners(channel);
    for (const listener of listeners) {
      try {
        (listener as EventHandler)(payload as never);
      } catch (err) {
        // Failsafe: one broken subscriber must never disrupt publishers or peers
        console.warn(`[EventBus] Listener failed on "${channel}":`, err);
      }
    }
  }

  on(channel: string, handler: EventHandler): void {
    this.emitter.on(channel, handler);
  }

  off(channel: string, handler: EventHandler): void {
    this.emitter.off(channel, handler);
  }
}
