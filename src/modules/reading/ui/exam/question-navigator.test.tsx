// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { QuestionNavigator } from './question-navigator';

const parts = [
  { label: 'Part 1', questionNumbers: [1, 2] },
  { label: 'Part 2', questionNumbers: [3] },
];

function renderNavigator(activeQuestion: number | null = 2) {
  const onSelect = vi.fn();
  const onToggleFlag = vi.fn();
  render(
    <QuestionNavigator
      parts={parts}
      answers={{ 1: { value: 'TRUE', flagged: false }, 2: { value: '', flagged: true } }}
      activeQuestion={activeQuestion}
      onSelect={onSelect}
      onToggleFlag={onToggleFlag}
    />,
  );
  return { onSelect, onToggleFlag };
}

describe('QuestionNavigator', () => {
  it('describes each question’s state', () => {
    renderNavigator();
    expect(screen.getByRole('button', { name: 'Question 1, answered' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Question 2, flagged for review' })).toHaveAttribute(
      'aria-current',
      'step',
    );
    expect(screen.getByRole('button', { name: 'Question 3' })).toBeInTheDocument();
  });

  it('navigates to a question, and to the previous and next questions', async () => {
    const user = userEvent.setup();
    const { onSelect } = renderNavigator();

    await user.click(screen.getByRole('button', { name: 'Question 3' }));
    await user.click(screen.getByRole('button', { name: 'Previous question' }));
    await user.click(screen.getByRole('button', { name: 'Next question' }));

    expect(onSelect.mock.calls).toEqual([[3], [1], [3]]);
  });

  it('flags the active question for review', async () => {
    const user = userEvent.setup();
    const { onToggleFlag } = renderNavigator();

    const review = screen.getByRole('button', { name: /Review 2/ });
    expect(review).toHaveAttribute('aria-pressed', 'true');
    await user.click(review);

    expect(onToggleFlag).toHaveBeenCalledWith(2);
  });

  it('disables navigation that is not possible', () => {
    renderNavigator(1);
    expect(screen.getByRole('button', { name: 'Previous question' })).toBeDisabled();
  });
});
