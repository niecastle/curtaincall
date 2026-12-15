package com.curtaincall.backend.config;
/* 스프링한테 "필요한 도구를 미리 만들어서 필요한 곳에 주입해줘"라고 알려주는 설정 클래스 */
import org.modelmapper.ModelMapper;
import org.modelmapper.convention.MatchingStrategies;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RootConfig {

    @Bean
    public ModelMapper getMapper() {
        ModelMapper modelMapper = new ModelMapper(); // 엔티티와 DTO 사이를 오가는 도구 - 이름이 같은 필드끼리 자동 복사
        modelMapper.getConfiguration()
                .setFieldMatchingEnabled(true)
                .setFieldAccessLevel(org.modelmapper.config.Configuration.AccessLevel.PRIVATE)
                .setMatchingStrategy(MatchingStrategies.LOOSE);
        return modelMapper;
    }
}
