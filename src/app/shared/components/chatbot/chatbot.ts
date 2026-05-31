import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewChecked,
  OnInit,
  Input,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatMessage } from '../../models/chatbot.model';

@Component({
  selector: 'app-chatbot',
  imports: [FormsModule, CommonModule],
  templateUrl: './chatbot.html',
  styleUrl: './chatbot.css',
})
export class Chatbot implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  @ViewChild('chatInput') private chatInput!: ElementRef;

  // ── Character image config ─────────────────────────────────────────────
  // Default path — drop your image at /assets/images/chat-character.png
  // Or override per-use: <app-chat-bot botCharacterImage="/assets/images/leaf-owl.png" />
  @Input() botCharacterImage = '/assets/images/chatbot.svg';
  @Input() botName = 'Leafy';

  // Fallback icon src shown if the image 404s
  readonly fallbackImage = '/assets/images/FolioLeaflet.svg';

  // ── State ──────────────────────────────────────────────────────────────
  isChatOpen = false;
  isBotTyping = false;
  hasUnread = true;
  showPulse = true;

  userMessage = '';
  chatMessages: ChatMessage[] = [];
  private nextId = 1;

  ngOnInit(): void {
    setTimeout(() => (this.showPulse = false), 4000);
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  toggleChat(): void {
    this.isChatOpen = !this.isChatOpen;
    if (this.isChatOpen) {
      this.hasUnread = false;
      setTimeout(() => this.chatInput?.nativeElement?.focus(), 150);
    }
  }

  sendMessage(): void {
    const text = this.userMessage.trim();
    if (!text) return;
    this.pushMessage('user', text);
    this.userMessage = '';
    this.simulateBotReply(text);
  }

  sendQuickReply(text: string): void {
    this.pushMessage('user', text);
    this.simulateBotReply(text);
  }

  /** Called by (error) on every <img> — swaps to the fallback SVG logo */
  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.src !== this.fallbackImage) {
      img.src = this.fallbackImage;
    }
  }

  // ── private helpers ────────────────────────────────────────────────────

  private pushMessage(role: 'user' | 'bot', text: string): void {
    this.chatMessages.push({ id: this.nextId++, role, text });
  }

  private simulateBotReply(userText: string): void {
    this.isBotTyping = true;
    // Replace this timeout with a real HTTP / AI API call
    setTimeout(() => {
      this.isBotTyping = false;
      this.pushMessage('bot', this.mockReply(userText));
    }, 1200);
  }

  private mockReply(input: string): string {
    const lower = input.toLowerCase();
    if (lower.includes('recommend'))
      return 'Great question! Try "The Name of the Wind" by Patrick Rothfuss or "Circe" by Madeline Miller. Want me to filter by genre?';
    if (lower.includes('borrowed') || lower.includes('my books'))
      return 'You currently have 3 books borrowed. Head to your profile page to see due dates and renew any titles.';
    if (lower.includes('return'))
      return 'Returning a book is easy — go to My Profile → Borrowed Books and click "Return". Need help finding it?';
    return "I'd be happy to help! You can browse the full catalog at the Books page, or ask me about a specific title or author.";
  }

  private scrollToBottom(): void {
    try {
      const el = this.messagesContainer?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    } catch { }
  }
}
