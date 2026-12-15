package com.curtaincall.backend.config;
/* API 문서 화면의 제목 */
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI blogApi() {
        return new OpenAPI().info(new Info()
                .title("극단 커튼콜 API")
                .version("1.0")
                .description("극단 커튼콜 프론트엔드에서 사용하는 백엔드 API입니다."));
    }
}
