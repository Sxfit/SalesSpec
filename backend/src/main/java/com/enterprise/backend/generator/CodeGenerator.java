package com.enterprise.backend.generator;

import com.baomidou.mybatisplus.generator.FastAutoGenerator;
import com.baomidou.mybatisplus.generator.config.OutputFile;
import com.baomidou.mybatisplus.generator.config.rules.DbColumnType;
import com.baomidou.mybatisplus.generator.engine.VelocityTemplateEngine;

import java.sql.Types;
import java.util.Collections;

/**
 * MyBatis-Plus 代码生成器
 *
 * 使用说明:
 * 1. 修改数据库连接信息
 * 2. 修改作者名
 * 3. 修改要生成的表名
 * 4. 运行 main 方法
 *
 * @author Enterprise Team
 */
@SuppressWarnings("deprecation")
public class CodeGenerator {

    public static void main(String[] args) {
        // 数据库连接信息
        String url = "jdbc:mysql://localhost:3306/enterprise_dev?useUnicode=true&characterEncoding=utf8&zeroDateTimeBehavior=convertToNull&useSSL=false&serverTimezone=GMT%2B8";
        String username = "root";
        String password = "root";

        // 生成配置
        FastAutoGenerator.create(url, username, password)
                // 全局配置
                .globalConfig(builder -> {
                    builder.author("Enterprise Team") // 设置作者
                            .outputDir(System.getProperty("user.dir") + "/src/main/java") // 指定输出目录
                            .commentDate("yyyy-MM-dd") // 注释日期
                            .enableSwagger() // 开启 swagger 模式
                            .disableOpenDir(); // 禁止打开输出目录
                })
                // 包配置
                .packageConfig(builder -> {
                    builder.parent("com.enterprise.backend") // 设置父包名
                            .moduleName("") // 设置父包模块名
                            .entity("entity") // 设置实体类包名
                            .mapper("mapper") // 设置 Mapper 包名
                            .service("service") // 设置 Service 包名
                            .serviceImpl("service.impl") // 设置 Service Impl 包名
                            .controller("controller") // 设置 Controller 包名
                            .pathInfo(Collections.singletonMap(OutputFile.xml,
                                    System.getProperty("user.dir") + "/src/main/resources/mapper")); // 设置 mapperXml 生成路径
                })
                // 策略配置
                .strategyConfig(builder -> {
                    builder.addInclude("sys_user") // 设置需要生成的表名(可多个)
                            // Entity 策略配置
                            .entityBuilder()
                            .enableLombok() // 开启 lombok 模型
                            .enableTableFieldAnnotation() // 开启生成实体时生成字段注解
                            .superClass("com.enterprise.backend.common.entity.BaseEntity") // 设置父类
                            .addSuperEntityColumns("id", "create_time", "update_time", "create_by", "update_by", "deleted") // 设置父类公共字段
                            .logicDeleteColumnName("deleted") // 逻辑删除字段名
                            .versionColumnName("version") // 乐观锁字段名
                            // Controller 策略配置
                            .controllerBuilder()
                            .enableRestStyle() // 开启生成@RestController 控制器
                            // Service 策略配置
                            .serviceBuilder()
                            .formatServiceFileName("%sService") // 格式化 service 接口文件名称
                            .formatServiceImplFileName("%sServiceImpl") // 格式化 service 实现类文件名称
                            // Mapper 策略配置
                            .mapperBuilder()
                            .enableMapperAnnotation(); // 开启 @Mapper 注解
                })
                // 模板引擎配置(默认 Velocity 可选模板引擎 Beetl 或 Freemarker)
                .templateEngine(new VelocityTemplateEngine())
                // 执行
                .execute();
    }
}
