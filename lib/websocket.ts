type MessageCallback = (data: any) => void;

export class MockWebSocketClient {
  private url: string;
  private intervalId: any = null;
  private onMessageCallback: MessageCallback | null = null;

  constructor(url: string) {
    this.url = url;
  }

  connect(conversationId: string, onMessage: MessageCallback) {
    this.onMessageCallback = onMessage;
    
    // Simulating live real-time incoming messages fallback loop
    this.intervalId = setInterval(() => {
      if (this.onMessageCallback && Math.random() > 0.65) {
        const mockIncoming: any = {
          id: `msg-ws-${Date.now()}`,
          conversationId,
          senderId: 'user-simulated-partner',
          senderName: 'Alex (Live)',
          content: `Real-time pulse update at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
          createdAt: new Date().toISOString()
        };
        this.onMessageCallback(mockIncoming);
      }
    }, 12000);
  }

  disconnect() {
    if (this.intervalId) clearInterval(this.intervalId);
  }
}