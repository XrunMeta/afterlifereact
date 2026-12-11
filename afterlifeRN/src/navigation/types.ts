import type { v_e56625 } from "ixigazcpvfldbecwtbvavtbi";

export type RootStackParamList = {
  Auth: undefined;
  Main: v_e56625<MainTabParamList> | undefined;
  Chat: {
    cloneId: number;
    name?: string;
    image?: string | null;

    fortunePromptAt?: number;
  };
  Call: { cloneId: number; name?: string; image?: string | number };

  PreCallFaceEnroll: {
    cloneId: number;
    name?: string;
    image?: string | number;

    midCall?: boolean;

    accountSelfMatch?: boolean;
  };
  RestoreDeleted: undefined;
  GDPRDelete: undefined;

  InviteAccept: { token: string };

  Notifications: undefined;

  UserProfile: { userId: number };

  UserFollowList: { userId: number; mode: "followers" | "following"; userName?: string };

  UserCloneList: { userId: number; userName?: string };

  CloneFeed: {
    feed?: import("../api/clones").DiscoverFeedItem;
    cloneId?: number;

    openComments?: boolean;
  };

  ResetPassword: { email?: string } | undefined;

  FortuneResult: {
    summary: string;
    preview?: string;
    showAd?: boolean;

    pillars?: {
      year: string;
      month: string;
      day: string;
      hour: string | null;
    };
    dayMaster?: string;

    llmReading?: {
      yearBanner: string;
      dayMasterBody: string;
      elements: Array<{ name: "목" | "화" | "토" | "금" | "수"; count: number }>;
      areas: Array<{ title: string; stars: number; body: string }>;
      months: Array<{ m: number; h: number; good: boolean; rest: boolean }>;
    } | null;

    cloneId?: number;
    cloneName?: string;
    cloneImage?: string | null;
  };
};

export type AuthStackParamList = {
  Login: undefined;

  Signup:
    | {
        google?: { idToken: string; email: string; name?: string | null };
        apple?: {
          identityToken: string;
          email: string;
          fullName?: { givenName?: string | null; familyName?: string | null } | null;
          isPrivateEmail?: boolean;
        };
      }
    | undefined;
  EmailVerify: {
    email: string;
    password: string;
    name: string;
    phone?: string;
    gender?: "male" | "female" | "other";

    birthDate: string;
    interests?: string[];

    country?: string;
    mobileCode?: number;
    region?: string;
    marketingConsent: boolean;

    agreeCallLearning?: boolean;

    agreeFaceBiometric?: boolean;

    agreeLocation?: boolean;

    pushToken?: string;
    platform?: "ios" | "android" | "web";
    deviceId?: string;

    referralCode?: string;
  };

  EmailOtpLogin: { email: string; autoLogin: boolean; password?: string };
  ForgotPassword: undefined;

};

export type MainTabParamList = {
  HomeTab: undefined;

  SearchTab: { initialQuery?: string } | undefined;
  ClonesTab: v_e56625<ClonesStackParamList> | undefined;
  CreateTab: undefined;

  ShortsTab: { openIntimacyCloneId?: number } | undefined;
  MyTab: v_e56625<MyStackParamList> | undefined;
};

export type ClonesStackParamList = {

  Dashboard:
    | {
        openIntimacyCloneId?: number;
        openStatsCloneId?: number;
        openStatsTab?: "likes" | "comments" | "gifts" | "followers";
      }
    | undefined;
  CloneDetail: { cloneId: number };
  CloneEdit: { cloneId: number };
  CloneVisibility: { cloneId: number };
  CloneInvite: { cloneId: number };
  CloneLearn: { cloneId: number };
  InviteStatus: undefined;

  GiftBox:
    | {
        initialTab?: "received" | "sent" | "exchange";
        view?: "activity" | "exchange";
      }
    | undefined;
};

export type ShareStackParamList = {
  ShareRequests: undefined;
};

export type CreateStackParamList = {

  Step3: undefined;
  Step4: undefined;
  PersonaAssistant: undefined;
  Step5: undefined;
  Step7: undefined;
  Step8: { cloneId: number };
};

export type MyStackParamList = {
  MyHome: undefined;
  EditProfile: undefined;
  NotificationSettings: undefined;
  PrivacySettings: undefined;

  Agreements: { section?: "face" | "terms" } | undefined;

  OpenSourceLicenses: undefined;
  OpenSourceLicenseDetail: { index: number };
  SavedItems: undefined;
  RememberingClones: undefined;
  RememberingCloneDetail: { cloneId: number; cloneName: string };
  LanguageSettings: undefined;
  PaymentPin: undefined;
  InviteStatus: undefined;
  BlockedList: undefined;
  Transactions: undefined;
  Reports: { tab?: "made" | "received" } | undefined;

  DeactivateAccount: undefined;
  SettingsGroup: { group: "account" | "notifications" | "face" | "service" | "app" };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
