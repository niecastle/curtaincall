package com.curtaincall.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class PageRequestDTO {

    @Builder.Default
    private int page = 1;
    @Builder.Default
    private int size = 10;

    private String keyword;

    public int getPage() {
        return Math.max(page, 1);
    }

    public int getSize() {
        return (size < 1 || size > 100) ? 10 : size;
    }

    public Pageable getPageable(String... props) {
        return PageRequest.of(getPage() - 1, getSize(), Sort.by(props).descending());
    }
}