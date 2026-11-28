import { InjectionToken } from '@angular/core';

/**
 * Central API configuration ready for future ASP.NET Core Web API integration.
 */
export interface ApiConfig {
  readonly baseUrl: string;
  readonly useMockProviders: boolean;
  readonly version: string;
}

export const DEFAULT_API_CONFIG: ApiConfig = {
  baseUrl: '/api/v1',
  useMockProviders: true,
  version: '1.0.0-mock',
};

export const API_CONFIG = new InjectionToken<ApiConfig>('API_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_API_CONFIG,
});

/**
 * Configurable business policy flags for pending requirements documented in Requirements/00-README.md.
 * Keeping these explicit and centralized prevents hard-coding irreversible business rules.
 */
export type CapacityPolicyMode = 'totalTravelers' | 'primaryOnly';

export interface AppPolicyConfig {
  /** 'totalTravelers' = primary + companions count against allocation; 'primaryOnly' = only primary members count */
  readonly capacityPolicy: CapacityPolicyMode;
  /** Whether coordinators may register external (non-system) primary members */
  readonly allowExternalMembers: boolean;
  /** Maximum companions per primary member assignment (per PRD: max 4) */
  readonly maxCompanionsPerAssignment: number;
  /** Allowed document MIME types and extensions */
  readonly allowedDocumentMimeTypes: readonly string[];
  readonly allowedDocumentExtensions: readonly string[];
  /** Maximum upload file size in bytes (default 5 MB) */
  readonly maxDocumentSizeBytes: number;
  /** Whether a document attachment is mandatory during primary registration */
  readonly requireDocumentOnAssignment: boolean;
  /** Whether departments may be marked Complete while capacity remains unused */
  readonly allowCompleteWithUnusedCapacity: boolean;
  /** Whether closing a trip strictly requires all departments to be Completed */
  readonly requireAllDepartmentsCompletedToClose: boolean;
  /** Whether withdrawing/deleting a Draft trip or Open assignment is enabled */
  readonly allowWithdrawAssignment: boolean;
}

export const DEFAULT_POLICY_CONFIG: AppPolicyConfig = {
  capacityPolicy: 'totalTravelers',
  allowExternalMembers: true,
  maxCompanionsPerAssignment: 4,
  allowedDocumentMimeTypes: ['application/pdf'],
  allowedDocumentExtensions: ['.pdf'],
  maxDocumentSizeBytes: 5 * 1024 * 1024,
  requireDocumentOnAssignment: true,
  allowCompleteWithUnusedCapacity: true,
  requireAllDepartmentsCompletedToClose: false,
  allowWithdrawAssignment: true,
};

export const APP_POLICY_CONFIG = new InjectionToken<AppPolicyConfig>('APP_POLICY_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_POLICY_CONFIG,
});
