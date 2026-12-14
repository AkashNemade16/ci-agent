export class ConversationMemory {
  private messages: unknown[] = []

  add(message: unknown) {
    this.messages.push(message)
  }

  getAll() {
    return this.messages
  }

  clear() {
    this.messages = []
  }
}