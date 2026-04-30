export interface Draft {
  id: string;
  title: string;
  body: string;
  status: "draft" | "review" | "published";
  createdAt: Date;
  updatedAt: Date;
}

export class DraftManager {
  private drafts: Map<string, Draft> = new Map();

  create(title: string, body: string): Draft {
    const id = crypto.randomUUID();
    const now = new Date();
    const draft: Draft = {
      id,
      title,
      body,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    };
    this.drafts.set(id, draft);
    return draft;
  }

  updateTitle(id: string, title: string): Draft {
    const draft = this.getDraft(id);
    draft.title = title;
    draft.updatedAt = new Date();
    return draft;
  }

  updateBody(id: string, body: string): Draft {
    const draft = this.getDraft(id);
    draft.body = body;
    draft.updatedAt = new Date();
    return draft;
  }

  promote(id: string): Draft {
    const draft = this.getDraft(id);
    if (draft.status === "draft") {
      draft.status = "review";
    } else if (draft.status === "review") {
      draft.status = "published";
    }
    draft.updatedAt = new Date();
    return draft;
  }

  list(status?: Draft["status"]): Draft[] {
    const all = Array.from(this.drafts.values());
    return status ? all.filter((d) => d.status === status) : all;
  }

  private getDraft(id: string): Draft {
    const draft = this.drafts.get(id);
    if (!draft) {
      throw new Error(`Draft not found: ${id}`);
    }
    return draft;
  }
}
