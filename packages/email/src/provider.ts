export type ServiceEmailMessage = {
  idempotencyKey: string;
  recipient: string;
  subject: string;
  text: string;
};

export type ServiceEmailResult = {
  messageId: string;
};

export interface ServiceEmailProvider {
  send(message: ServiceEmailMessage): Promise<ServiceEmailResult>;
}
