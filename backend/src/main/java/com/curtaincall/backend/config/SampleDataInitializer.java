package com.curtaincall.backend.config;

import com.curtaincall.backend.domain.Inquiry;
import com.curtaincall.backend.domain.InquiryAnswer;
import com.curtaincall.backend.repository.InquiryAnswerRepository;
import com.curtaincall.backend.repository.InquiryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "curtaincall.init-sample", havingValue = "true")
public class SampleDataInitializer implements CommandLineRunner {

    private final InquiryRepository inquiryRepository;
    private final InquiryAnswerRepository answerRepository;

    @Override
    public void run(String... args) {
        if (inquiryRepository.count() > 0) {
            return;
        }

        Inquiry inquiry1 = inquiryRepository.save(Inquiry.builder()
                .title("재관람 할인 적용 기준이 궁금합니다")
                .content("같은 작품을 다시 예매할 때만 재관람 할인이 적용되나요?")
                .category("예매 문의")
                .authorUsername("user1")
                .build());

        Inquiry inquiry2 = inquiryRepository.save(Inquiry.builder()
                .title("휠체어석 예매는 어떻게 하나요?")
                .content("휠체어석과 동반자 좌석은 전화로 예매해야 하나요?")
                .category("좌석 문의")
                .authorUsername("user2")
                .build());

        inquiryRepository.save(Inquiry.builder()
                .title("공연 시작 후 입장할 수 있나요?")
                .content("공연 시작 시간보다 조금 늦을 것 같은데 중간 입장이 가능한가요?")
                .category("공연 문의")
                .authorUsername("user3")
                .build());

        answerRepository.saveAll(List.of(
                InquiryAnswer.builder()
                        .inquiry(inquiry1)
                        .content("안녕하세요. 재관람 할인은 같은 작품을 다시 관람하실 때 적용됩니다. 공연 당일 이전 관람 티켓을 지참해 주세요.")
                        .build(),
                InquiryAnswer.builder()
                        .inquiry(inquiry2)
                        .content("안녕하세요. 휠체어석은 전화 또는 현장 예매로 안내해 드리고 있습니다.")
                        .build()));
    }
}