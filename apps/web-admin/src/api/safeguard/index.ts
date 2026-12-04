export namespace SafeguardType {
  export interface ConfigRow {
    [key: string]: any;
    id: string;
    name: string;
    code: string;
    is_system?: 1 | 2;
    remark?: string;
  }
  export interface ConfigOptionRow {
    [key: string]: any;
    id: string;
    config_id: string;
    field: string;
    label: string;
    type?: string;
    order?: string;
    is_system?: 1 | 2;
    remark?: string;
  }
  export interface DictRow {
    [key: string]: any;
    id: string;
    name: string;
    code: string;
    status: 1 | 2;
    is_system?: 1 | 2;
    remark?: string;
  }
  export interface DictOptionRow {
    [key: string]: any;
    id: string;
    dict_id: string;
    label: string;
    value: string;
    color?: string;
    status?: 1 | 2;
    order?: string;
    is_system?: 1 | 2;
    remark?: string;
  }
  export interface AttachmentRow {
    [key: string]: any;
    id: string;
    attachment_type?: string;
    upload_mode?: number;
    origin_name: string;
    object_name?: string;
    hash?: string;
    type?: string;
    storage_path?: string;
    suffix?: string;
    size_byte?: number;
    size_info?: string;
    url?: string;
    remark?: string;
    create_at?: string;
    update_at?: string;
  }

  export interface UserLog {
    [key: string]: any;
    id: string;
    ip: string;
    create_at?: string;
  }

  export interface DbTableRow {
    [key: string]: any;
    TABLE_NAME: string;
    TABLE_COMMENT: string;
    TABLE_ROWS?: number;
    ENGINE?: string;
    TABLE_COLLATION?: string;
    CREATE_TIME?: string;
    UPDATE_TIME?: string;
  }

  export interface DbTableRowLower {
    [key: string]: any;
    table: string;
    table_name: string;
    table_charset: string;
    table_collation: string;
    table_comment: string;
    table_engine: string;
  }
  export interface DbTableSchemaKey {
    [key: string]: any;
    name: string;
    type: string;
    columns: Array<string>;
  }
  export interface DbTableSchemaColumn {
    [key: string]: any;
    primary_key: boolean;
    auto_increment: boolean;
    nullable: boolean;
    field: string;
    comment: string;
    default: string;
    len: null | string;
    type: string;
  }
  export interface DbTableSchema {
    [key: string]: any;
    columns: Array<DbTableSchemaColumn>;
    table: DbTableRowLower;
    keys: Array<DbTableSchemaKey>;
  }

  export interface MailRow {
    [key: string]: any;
    id: string;
  }

  export interface MonitorDisk {
    [key: string]: any;
    size: string;
    available: string;
    used: string;
    raw: MonitorDisk;
    filesystem: string;
    mounted_on: string;
    use_percentage: string;
    type: string;
  }

  export interface MonitorMemory {
    [key: string]: any;
    free: string;
    php: string;
    rate: string;
    total: string;
    used: string;
    raw: MonitorMemory;
  }

  export interface MonitorPhpEnv {
    [key: string]: any;
    display_errors: string;
    error_reporting: string;
    extension_dir: string;
    loaded_extensions: string;
    max_execution_time: string;
    memory_limit: string;
    os: string;
    php_version: string;
    post_max_size: string;
    project_path: string;
    upload_max_filesize: string;
  }

  export interface MonitorData {
    [key: string]: any;
    disk: Array<MonitorDisk>;
    memory: MonitorMemory;
    phpEnv: MonitorPhpEnv;
  }
}

export * from './attachment';
export * from './config';
export * from './config-option';
export * from './database';
export * from './dict';
export * from './dict-option';
export * from './log';
export * from './mail';
export * from './monitor';
