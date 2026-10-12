import { SupabaseClient } from '@supabase/supabase-js';
import { HelloWorldFunction } from '../domain/HelloWorldFunction';
type HelloWorldResponse = {
    message: string;
  };
export class SupabaseHelloWorldFunction implements HelloWorldFunction {
  constructor(private readonly client: Pick<SupabaseClient, 'functions'>) {}
  
  async invoke(): Promise<HelloWorldResponse> {
    const { data, error } = await this.client.functions.invoke('new-hello-world', {body: {name: 'Landon'},});

    if (error) {
      throw error;
    }

    return data;
  }
}
