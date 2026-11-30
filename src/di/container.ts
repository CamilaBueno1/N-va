import { closeAppwriteSession } from '../features/chat/infrastructure/appwrite/client';
import { environment } from '../shared/infrastructure/config/environment';
import { SupabaseAuthRepository } from '../features/auth/infrastructure/repositories/SupabaseAuthRepository';
import { SupabaseProductRepository } from '../features/products/infrastructure/repositories/SupabaseProductRepository';
import { SupabaseConversationRepository } from '../features/chat/infrastructure/repositories/SupabaseConversationRepository';
import { SupabaseChatRepository } from '../features/chat/infrastructure/repositories/SupabaseChatRepository';
import { AppwriteChatRepository } from '../features/chat/infrastructure/repositories/AppwriteChatRepository';
import { LoginUseCase } from '../features/auth/application/use-cases/LoginUseCase';
import { RegisterUseCase } from '../features/auth/application/use-cases/RegisterUseCase';
import { LogoutUseCase } from '../features/auth/application/use-cases/LogoutUseCase';
import { GetCurrentUserUseCase } from '../features/auth/application/use-cases/GetCurrentUserUseCase';
import { GetProductsUseCase } from '../features/products/application/use-cases/GetProductsUseCase';
import { GetProductByIdUseCase } from '../features/products/application/use-cases/GetProductByIdUseCase';
import { GetSellerProductsUseCase } from '../features/products/application/use-cases/GetSellerProductsUseCase';
import { CreateProductUseCase } from '../features/products/application/use-cases/CreateProductUseCase';
import { UpdateProductUseCase } from '../features/products/application/use-cases/UpdateProductUseCase';
import { GetOrCreateConversationUseCase } from '../features/chat/application/use-cases/GetOrCreateConversationUseCase';
import { GetConversationsUseCase } from '../features/chat/application/use-cases/GetConversationsUseCase';
import { GetMessagesUseCase } from '../features/chat/application/use-cases/GetMessagesUseCase';
import { SendMessageUseCase } from '../features/chat/application/use-cases/SendMessageUseCase';
import { SubscribeToMessagesUseCase } from '../features/chat/application/use-cases/SubscribeToMessagesUseCase';

import { SupabasePasswordRecoveryRepository } from '../features/auth/infrastructure/repositories/SupabasePasswordRecoveryRepository';
import { RequestPasswordResetUseCase } from '../features/auth/application/use-cases/RequestPasswordResetUseCase';
import { OpenPasswordRecoveryUseCase } from '../features/auth/application/use-cases/OpenPasswordRecoveryUseCase';
import { UpdateRecoveredPasswordUseCase } from '../features/auth/application/use-cases/UpdateRecoveredPasswordUseCase';

const passwordRecoveryRepository = new SupabasePasswordRecoveryRepository();
const authRepository = new SupabaseAuthRepository(
  environment.chatProvider === 'appwrite' ? closeAppwriteSession : undefined,
);
const productRepository = new SupabaseProductRepository();
const conversationRepository = new SupabaseConversationRepository();
const chatRepository = environment.chatProvider === 'appwrite'
  ? new AppwriteChatRepository()
  : new SupabaseChatRepository();

export const container = {
  passwordRecovery: {
    request: new RequestPasswordResetUseCase(passwordRecoveryRepository),
    open: new OpenPasswordRecoveryUseCase(passwordRecoveryRepository),
    update: new UpdateRecoveredPasswordUseCase(passwordRecoveryRepository),
  },
  auth: {
    login: new LoginUseCase(authRepository),
    register: new RegisterUseCase(authRepository),
    logout: new LogoutUseCase(authRepository),
    getCurrentUser: new GetCurrentUserUseCase(authRepository),
  },
  products: {
    getAll: new GetProductsUseCase(productRepository),
    getById: new GetProductByIdUseCase(productRepository),
    getSeller: new GetSellerProductsUseCase(productRepository),
    create: new CreateProductUseCase(productRepository),
    update: new UpdateProductUseCase(productRepository),
  },
  conversations: {
    getOrCreate: new GetOrCreateConversationUseCase(conversationRepository),
    getAll: new GetConversationsUseCase(conversationRepository),
  },
  chat: {
    getMessages: new GetMessagesUseCase(chatRepository),
    sendMessage: new SendMessageUseCase(chatRepository),
    subscribe: new SubscribeToMessagesUseCase(chatRepository),
  },
};
