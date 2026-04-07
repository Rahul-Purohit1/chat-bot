import { Injectable, inject } from '@angular/core';
import { Firestore, collection, doc, setDoc, updateDoc, addDoc, getDocs, query, where, orderBy, limit, serverTimestamp, Timestamp } from '@angular/fire/firestore';
import { ChatMessage } from '../models';
import { SidebarSession } from '../models';

@Injectable({ providedIn: 'root' })
export class SidebarSessionService {
  private firestore = inject(Firestore, { optional: true });

  private get isAvailable(): boolean {
    return this.firestore !== null;
  }

  async createSession(sessionId: string, page: string): Promise<void> {
    if (!this.isAvailable) return;

    const sessionRef = doc(this.firestore!, 'sidebar_sessions', sessionId);
    await setDoc(sessionRef, {
      id: sessionId,
      page,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      escalated: false,
      messageCount: 0,
    });
  }

  async writeMessage(sessionId: string, message: ChatMessage): Promise<void> {
    if (!this.isAvailable) return;

    const messagesRef = collection(this.firestore!, 'sidebar_sessions', sessionId, 'messages');
    await addDoc(messagesRef, {
      id: message.id,
      role: message.role,
      content: message.content,
      timestamp: Timestamp.fromDate(message.timestamp),
      type: message.type,
      metadata: message.metadata ?? null,
    });

    const sessionRef = doc(this.firestore!, 'sidebar_sessions', sessionId);
    await updateDoc(sessionRef, {
      updatedAt: serverTimestamp(),
      messageCount: (await this.getMessageCount(sessionId)),
    });
  }

  async markEscalated(sessionId: string): Promise<void> {
    if (!this.isAvailable) return;

    const sessionRef = doc(this.firestore!, 'sidebar_sessions', sessionId);
    await updateDoc(sessionRef, {
      escalated: true,
      updatedAt: serverTimestamp(),
    });
  }

  async getSessionMessages(sessionId: string): Promise<ChatMessage[]> {
    if (!this.isAvailable) return [];

    const messagesRef = collection(this.firestore!, 'sidebar_sessions', sessionId, 'messages');
    const q = query(messagesRef, orderBy('timestamp', 'asc'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map(d => {
      const data = d.data();
      return {
        id: data['id'],
        role: data['role'],
        content: data['content'],
        timestamp: (data['timestamp'] as Timestamp).toDate(),
        type: data['type'],
        metadata: data['metadata'] ?? undefined,
      } as ChatMessage;
    });
  }

  async getRecentSessionForPage(page: string): Promise<SidebarSession | null> {
    if (!this.isAvailable) return null;

    const sessionsRef = collection(this.firestore!, 'sidebar_sessions');
    const q = query(
      sessionsRef,
      where('page', '==', page),
      where('escalated', '==', false),
      orderBy('updatedAt', 'desc'),
      limit(1)
    );
    const snapshot = await getDocs(q);

    if (snapshot.empty) return null;

    const data = snapshot.docs[0].data();
    return {
      id: data['id'],
      page: data['page'],
      createdAt: (data['createdAt'] as Timestamp).toDate(),
      updatedAt: (data['updatedAt'] as Timestamp).toDate(),
      escalated: data['escalated'],
      messageCount: data['messageCount'],
    };
  }

  private async getMessageCount(sessionId: string): Promise<number> {
    const messagesRef = collection(this.firestore!, 'sidebar_sessions', sessionId, 'messages');
    const snapshot = await getDocs(messagesRef);
    return snapshot.size;
  }
}
