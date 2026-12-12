import { ChatItem, answeredExchanges } from './public-assistant.component';

describe('answeredExchanges', () => {
  it('sends only questions that got a normal answer', () => {
    const messages: ChatItem[] = [
      { role: 'user', text: 'I have severe chest pain' },
      { role: 'assistant', text: 'This sounds urgent.', emergency: { level: 'EMERGENCY', category: 'MEDICAL', title: '', message: '', contacts: [], emergencyBooking: false } },
      { role: 'user', text: 'What does it cost?' },
      { role: 'assistant', text: 'The assistant is unavailable right now.', failed: true },
      { role: 'user', text: 'What is CareSync?' },
      { role: 'assistant', text: 'A telehealth app.' },
      { role: 'user', text: 'still waiting for an answer' },
    ];

    expect(answeredExchanges(messages)).toEqual([
      { role: 'user', text: 'What is CareSync?' },
      { role: 'assistant', text: 'A telehealth app.' },
    ]);
  });

  it('is empty before the first answer', () => {
    expect(answeredExchanges([])).toEqual([]);
    expect(answeredExchanges([{ role: 'user', text: 'Hi' }])).toEqual([]);
  });
});
