import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { AlertOctagon, RotateCcw } from 'lucide-react-native';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary] Uncaught runtime exception:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <View className="flex-1 bg-bg-offWhite justify-center p-6">
          <View className="bg-white rounded-3xl p-6 border border-gray-100 shadow-md items-center">
            <View className="w-16 h-16 bg-rose-500/10 rounded-full items-center justify-center mb-4">
              <AlertOctagon size={36} color="#E74C3C" />
            </View>

            <Text className="text-xl font-bold text-text-onLight text-center mb-2">
              Something Went Wrong
            </Text>

            <Text className="text-xs text-text-muted text-center mb-4 leading-4 px-2">
              An unexpected runtime error occurred. You can reload the application to restore state.
            </Text>

            {this.state.error && (
              <View className="p-3 bg-gray-100 rounded-2xl w-full mb-6 max-h-32">
                <ScrollView>
                  <Text className="text-xs font-mono text-rose-700">
                    {this.state.error.toString()}
                  </Text>
                </ScrollView>
              </View>
            )}

            <Pressable
              onPress={this.handleReset}
              className="py-3.5 px-6 bg-primary-deepPurple rounded-2xl flex-row items-center justify-center gap-2 w-full active:opacity-90 shadow-sm cursor-pointer"
            >
              <RotateCcw size={18} color="#FFFFFF" />
              <Text className="text-sm font-bold text-white">Reload Application</Text>
            </Pressable>
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}
