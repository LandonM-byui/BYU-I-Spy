import { invokeHelloWorld } from '../src/services/invokeHelloWorld';
import { HelloWorldFunction } from '../src/domain/HelloWorldFunction';

describe('invokeHelloWorld', () => {
  it('returns the response from the injected HelloWorld function', async () => {
    const helloWorldFunction: HelloWorldFunction = {
      invoke: jest.fn().mockResolvedValue({ message: 'Hello world' }),
    };

    await expect(invokeHelloWorld(helloWorldFunction)).resolves.toEqual({ message: 'Hello world' });
    expect(helloWorldFunction.invoke).toHaveBeenCalledTimes(1);
  });

  it('passes through a function invocation error', async () => {
    const error = new Error('Edge Function request failed');
    const helloWorldFunction: HelloWorldFunction = {
      invoke: jest.fn().mockRejectedValue(error),
    };

    await expect(invokeHelloWorld(helloWorldFunction)).rejects.toBe(error);
  });
});
