import { Draft, DraftManager } from "./manager";

export interface WorkflowEvent {
  type: "created" | "title_updated" | "body_updated" | "promoted";
  draftId: string;
  timestamp: Date;
  payload: Record<string, unknown>;
}

export class DraftWorkflow {
  private manager: DraftManager;
  private events: WorkflowEvent[] = [];

  constructor(manager: DraftManager) {
    this.manager = manager;
  }

  createDraft(title: string, body: string): Draft {
    const draft = this.manager.create(title, body);
    this.record("created", draft.id, { title, body });
    return draft;
  }

  updateTitle(id: string, newTitle: string): Draft {
    const draft = this.manager.updateTitle(id, newTitle);
    this.record("title_updated", id, { title: newTitle });
    return draft;
  }

  promoteDraft(id: string): Draft {
    const draft = this.manager.promote(id);
    this.record("promoted", id, { status: draft.status });
    return draft;
  }

  getHistory(draftId: string): WorkflowEvent[] {
    return this.events.filter((e) => e.draftId === draftId);
  }

  private record(
    type: WorkflowEvent["type"],
    draftId: string,
    payload: Record<string, unknown>,
  ): void {
    this.events.push({ type, draftId, timestamp: new Date(), payload });
  }
}
