import { act, fireEvent, render } from '@testing-library/react-native';
import FindingJourneyScreen from '../src/screens/FindingJourneyScreen';
import { FindingJourney } from '../src/domain/FindingJourney';

const buildJourney = (count: number): FindingJourney => ({
  journeyId: 'journey-1',
  finds: Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `Find place ${index + 1}`,
    photoUrl: null,
    latitude: 43,
    longitude: -111,
  })),
  startedAt: 1_000,
  expiresAt: 10_000_000,
  completedFindIds: [],
  points: 0,
  status: 'active',
});

describe('FindingJourneyScreen', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows an initialization state until saved journey progress has loaded', async () => {
    let resolveResume: ((journey: FindingJourney | null) => void) | undefined;
    const journeyService = {
      resume: jest.fn(() => new Promise<FindingJourney | null>((resolve) => { resolveResume = resolve; })),
      start: jest.fn(),
      completeCurrentFind: jest.fn(),
      clear: jest.fn(),
    };
    const { getByText, queryByText, findByText } = await render(
      <FindingJourneyScreen journeyService={journeyService} onOpenCamera={jest.fn()} />,
    );

    expect(getByText('Loading your journey...')).toBeTruthy();
    expect(queryByText('How many finds are in your journey?')).toBeNull();

    resolveResume?.(null);

    expect(await findByText('How many finds are in your journey?')).toBeTruthy();
  });

  it('shows a retryable error instead of the setup screen when saved progress cannot load', async () => {
    const journeyService = {
      resume: jest.fn().mockRejectedValue(new Error('storage unavailable')),
      start: jest.fn(),
      completeCurrentFind: jest.fn(),
      clear: jest.fn(),
    };
    const { findByText, getByRole, queryByText } = await render(
      <FindingJourneyScreen journeyService={journeyService} onOpenCamera={jest.fn()} />,
    );

    expect(await findByText('Could not load your saved finding journey.')).toBeTruthy();
    expect(getByRole('button', { name: 'Retry loading journey' })).toBeTruthy();
    expect(queryByText('How many finds are in your journey?')).toBeNull();
  });

  it('prompts for the number of finds when opened', async () => {
    const journeyService = { resume: jest.fn().mockResolvedValue(null), start: jest.fn(), completeCurrentFind: jest.fn(), clear: jest.fn() };
    const { getByText, getByLabelText, getByRole } = await render(<FindingJourneyScreen journeyService={journeyService} onOpenCamera={jest.fn()} />);

    expect(getByText('How many finds are in your journey?')).toBeTruthy();
    expect(getByRole('button', { name: 'Choose 1 find' })).toBeTruthy();
    expect(getByRole('button', { name: 'Choose 5 finds' })).toBeTruthy();
    expect(getByLabelText('Number of finds')).toBeTruthy();
    expect(getByRole('button', { name: 'Create Journey' })).toBeTruthy();
  });

  it('selects a journey count from the visual choices', async () => {
    const journeyService = { resume: jest.fn().mockResolvedValue(null), start: jest.fn().mockResolvedValue(buildJourney(3)), completeCurrentFind: jest.fn(), clear: jest.fn() };
    const { getByRole } = await render(<FindingJourneyScreen journeyService={journeyService} onOpenCamera={jest.fn()} />);

    await fireEvent.press(getByRole('button', { name: 'Choose 3 finds' }));
    await fireEvent.press(getByRole('button', { name: 'Create Journey' }));

    expect(journeyService.start).toHaveBeenCalledWith(3);
  });

  it('shows a separate numbered circle for each requested find', async () => {
    const journeyService = {
      resume: jest.fn().mockResolvedValue(null),
      start: jest.fn().mockResolvedValue(buildJourney(3)),
      completeCurrentFind: jest.fn(),
      clear: jest.fn(),
    };
    const { getByLabelText, getByRole, queryByText, findByLabelText } = await render(<FindingJourneyScreen journeyService={journeyService} onOpenCamera={jest.fn()} />);

    await fireEvent.changeText(getByLabelText('Number of finds'), '3');
    await fireEvent.press(getByRole('button', { name: 'Create Journey' }));

    expect(await findByLabelText('Find 1')).toBeTruthy();
    expect(await findByLabelText('Find 2')).toBeTruthy();
    expect(await findByLabelText('Find 3')).toBeTruthy();
    expect(queryByText('How many finds are in your journey?')).toBeNull();
  });

  it('returns to the journey count prompt when Home is selected', async () => {
    const onNavigateHome = jest.fn();
    const journeyService = { resume: jest.fn().mockResolvedValue(null), start: jest.fn(), completeCurrentFind: jest.fn(), clear: jest.fn() };
    const { getByRole } = await render(<FindingJourneyScreen journeyService={journeyService} onOpenCamera={jest.fn()} onNavigateHome={onNavigateHome} />);

    await fireEvent.press(getByRole('button', { name: 'Home' }));

    expect(onNavigateHome).toHaveBeenCalledTimes(1);
  });

  it('keeps later finds disabled until the current find is completed', async () => {
    const journey: FindingJourney = {
      journeyId: 'journey-1',
      finds: [
        { id: 1, name: 'Library', photoUrl: null, latitude: 43, longitude: -111 },
        { id: 2, name: 'Garden', photoUrl: null, latitude: 43, longitude: -111 },
      ],
      startedAt: 1_000,
      expiresAt: 3_601_000,
      completedFindIds: [],
      points: 0,
      status: 'active',
    };
    const journeyService = {
      resume: jest.fn().mockResolvedValue(journey),
      start: jest.fn(),
      completeCurrentFind: jest.fn(),
      clear: jest.fn(),
    };
    const { findByRole } = await render(<FindingJourneyScreen journeyService={journeyService} onOpenCamera={jest.fn()} />);

    expect((await findByRole('button', { name: 'Find 1' })).props.accessibilityState.disabled).toBe(false);
    expect((await findByRole('button', { name: 'Find 2' })).props.accessibilityState.disabled).toBe(true);
  });

  it('shows the earned points screen after the last find is verified', async () => {
    const onFindCompleted = jest.fn();
    const activeJourney = buildJourney(1);
    const completedJourney = { ...activeJourney, completedFindIds: [1], points: 100, status: 'completed' as const };
    const journeyService = {
      resume: jest.fn().mockResolvedValue(activeJourney),
      start: jest.fn(),
      completeCurrentFind: jest.fn().mockResolvedValue(completedJourney),
      clear: jest.fn(),
    };
    const onOpenCamera = jest.fn().mockResolvedValue({ status: 'captured', uri: 'file:///find.jpg', latitude: 43, longitude: -111 });
    const { findByRole, findByText } = await render(
      <FindingJourneyScreen journeyService={journeyService} onOpenCamera={onOpenCamera} onFindCompleted={onFindCompleted} />,
    );

    await fireEvent.press(await findByRole('button', { name: 'Find 1' }));
    await fireEvent.press(await findByRole('button', { name: 'Open camera' }));

    expect(journeyService.completeCurrentFind).toHaveBeenCalledWith({ latitude: 43, longitude: -111 });
    expect(onFindCompleted).toHaveBeenCalledTimes(1);
    expect(await findByText('Journey Complete!')).toBeTruthy();
    expect(await findByText('You earned 100 points.')).toBeTruthy();
  });

  it('returns to Landing and clears the completed journey', async () => {
    const completedJourney = { ...buildJourney(1), completedFindIds: [1], points: 100, status: 'completed' as const };
    const journeyService = {
      resume: jest.fn().mockResolvedValue(completedJourney),
      start: jest.fn(),
      completeCurrentFind: jest.fn(),
      clear: jest.fn().mockResolvedValue(undefined),
    };
    const onNavigateHome = jest.fn();
    const { findByRole } = await render(
      <FindingJourneyScreen journeyService={journeyService} onOpenCamera={jest.fn()} onNavigateHome={onNavigateHome} />,
    );

    await fireEvent.press(await findByRole('button', { name: 'Return to Landing' }));

    expect(journeyService.clear).toHaveBeenCalledTimes(1);
    expect(onNavigateHome).toHaveBeenCalledTimes(1);
  });

  it('shows a timeout summary with points earned before the deadline', async () => {
    const timedOutJourney = { ...buildJourney(2), completedFindIds: [1], points: 100, status: 'timed-out' as const };
    const journeyService = {
      resume: jest.fn().mockResolvedValue(timedOutJourney),
      start: jest.fn(),
      completeCurrentFind: jest.fn(),
      clear: jest.fn(),
    };
    const { findByText } = await render(
      <FindingJourneyScreen journeyService={journeyService} onOpenCamera={jest.fn()} />,
    );

    expect(await findByText('Time is up!')).toBeTruthy();
    expect(await findByText('You earned 100 points.')).toBeTruthy();
    expect(await findByText('1 of 2 finds completed.')).toBeTruthy();
  });

  it('unlocks the next bubble after the active find succeeds', async () => {
    const activeJourney = buildJourney(2);
    const nextJourney = { ...activeJourney, completedFindIds: [1], points: 100 };
    const journeyService = {
      resume: jest.fn().mockResolvedValue(activeJourney),
      start: jest.fn(),
      completeCurrentFind: jest.fn().mockResolvedValue(nextJourney),
      clear: jest.fn(),
    };
    const onOpenCamera = jest.fn().mockResolvedValue({ status: 'captured', uri: 'file:///find.jpg', latitude: 43, longitude: -111 });
    const { findByRole } = await render(
      <FindingJourneyScreen journeyService={journeyService} onOpenCamera={onOpenCamera} />,
    );

    await fireEvent.press(await findByRole('button', { name: 'Find 1' }));
    await fireEvent.press(await findByRole('button', { name: 'Open camera' }));

    expect((await findByRole('button', { name: 'Find 2' })).props.accessibilityState.disabled).toBe(false);
  });

  it('counts down from the saved deadline after starting a journey', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(1_000));
    const journey = { ...buildJourney(1), startedAt: 1_000, expiresAt: 10_000 };
    const journeyService = {
      resume: jest.fn().mockResolvedValue(null),
      start: jest.fn().mockResolvedValue(journey),
      completeCurrentFind: jest.fn(),
      clear: jest.fn(),
    };
    const { getByLabelText, getByRole, findByText, getByText } = await render(
      <FindingJourneyScreen journeyService={journeyService} onOpenCamera={jest.fn()} />,
    );

    await fireEvent.changeText(getByLabelText('Number of finds'), '1');
    await fireEvent.press(getByRole('button', { name: 'Create Journey' }));
    expect(await findByText('Time remaining: 00:00:09')).toBeTruthy();

    await act(async () => { jest.advanceTimersByTime(1_000); });

    expect(getByText('Time remaining: 00:00:08')).toBeTruthy();
    jest.useRealTimers();
  });

  it('shows the timeout summary as soon as the saved deadline is reached', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(1_000));
    const activeJourney = { ...buildJourney(1), startedAt: 1_000, expiresAt: 3_000 };
    const timedOutJourney = { ...activeJourney, status: 'timed-out' as const };
    let started = false;
    const journeyService = {
      resume: jest.fn().mockImplementation(async () => {
        if (!started) return null;
        return Date.now() >= activeJourney.expiresAt ? timedOutJourney : activeJourney;
      }),
      start: jest.fn().mockImplementation(async () => {
        started = true;
        return activeJourney;
      }),
      completeCurrentFind: jest.fn(),
      clear: jest.fn(),
    };
    const { getByLabelText, getByRole, findByText } = await render(
      <FindingJourneyScreen journeyService={journeyService} onOpenCamera={jest.fn()} />,
    );

    await fireEvent.changeText(getByLabelText('Number of finds'), '1');
    await fireEvent.press(getByRole('button', { name: 'Create Journey' }));
    await act(async () => { jest.advanceTimersByTime(2_000); });

    expect(await findByText('Time is up!')).toBeTruthy();
    expect(await findByText('You earned 0 points.')).toBeTruthy();
    jest.useRealTimers();
  });
});
