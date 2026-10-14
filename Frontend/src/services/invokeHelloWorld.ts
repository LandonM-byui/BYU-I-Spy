import { HelloWorldFunction } from '../domain/HelloWorldFunction';

export function invokeHelloWorld(helloWorldFunction: HelloWorldFunction): Promise<unknown> {
  return helloWorldFunction.invoke();
}
