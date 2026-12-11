import { existsSync } from 'node:fs'

import { DataSource } from 'typeorm'

import { buildDataSourceOptions } from './database.config'

/**
 * 仅供 TypeORM CLI（migration:run / generate / revert）使用，应用本身由 ConfigModule 加载环境变量。
 * 加载顺序与 ConfigModule 一致：已存在的变量不会被后加载的文件覆盖。
 */
for (const file of ['.env.local', `.env.${process.env.NODE_ENV ?? 'development'}`, '.env']) {
  // 先做存在性检查：process.loadEnvFile 遇到不存在的文件会直接抛出异常
  if (existsSync(file))
    // 加载顺序即优先级（先加载的变量不会被后加载的文件覆盖）：.env.local > .env.{环境名} > .env
    process.loadEnvFile(file)
}

// TypeORM CLI 约定：typeorm -d 指向的文件必须默认导出一个 DataSource 实例（或配置对象）
export default new DataSource({
  // 展开复制 buildDataSourceOptions() 返回的完整连接配置（host/port/账号/entities/migrations 等），与 Nest 应用共用同一套配置来源
  ...buildDataSourceOptions(),
  // 初始化迁移会执行整份 SQL 脚本（含 SET FOREIGN_KEY_CHECKS 等多条语句）
  // 多语句执行仅限此处可信的迁移 SQL；面向用户输入的查询应保持默认关闭，以防 SQL 注入
  multipleStatements: true,
})
