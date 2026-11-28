import { PermissionCode } from '../../core/auth/permission.constants';

export type TableColumnType = 'text' | 'number' | 'date' | 'status' | 'ltr' | 'custom';

export interface TableColumn<T> {
  readonly key: string;
  readonly label: string;
  readonly sortable?: boolean;
  readonly type?: TableColumnType;
  readonly align?: 'start' | 'center' | 'end';
  readonly width?: string;
  readonly formatter?: (row: T) => string;
}

export interface TableActionItem<T> {
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
  readonly variant?: 'default' | 'danger' | 'primary' | 'success';
  readonly requiredPermissions?: readonly PermissionCode[];
  readonly isVisible?: (row: T) => boolean;
  readonly isDisabled?: (row: T) => boolean;
  readonly handler: (row: T) => void;
}
