import { useEffect, useState } from 'react'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { QueryClientProvider } from '@tanstack/react-query'
import { Provider as JotaiProvider, useSetAtom } from 'jotai'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { queryClient } from '../lib/query-client'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { initExperiments, getFeatureFlags } from '../experiments'
import { featureFlagsAtom } from '../experiments/atoms'
import { analytics } from '../tracking'
import { logger } from '../observability'

const AppInitializer = ({ children }: { children: React.ReactNode }) => {
  const setFeatureFlags = useSetAtom(featureFlagsAtom)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    const init = async () => {
      try {
        await initExperiments()
        const flags = await getFeatureFlags()
        setFeatureFlags(flags)
        analytics.identify(undefined)
        analytics.track('AppOpened', { timestamp: new Date().toISOString() })
        logger.info('App initialized', { flags })
      } catch (error) {
        logger.error('Failed to initialize app', error as Error)
      } finally {
        setIsReady(true)
      }
    }
    init()
  }, [setFeatureFlags])

  if (!isReady) {
    return null
  }

  return <>{children}</>
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <JotaiProvider>
          <ErrorBoundary>
            <AppInitializer>
              <Stack
                screenOptions={{
                  headerShown: false,
                  animation: 'slide_from_right',
                }}
              >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen
                  name="restaurant/[id]"
                  options={{
                    headerShown: true,
                    headerTitle: '',
                    headerBackTitle: 'Volver',
                    headerTintColor: '#FF6B35',
                    headerTransparent: true,
                  }}
                />
              </Stack>
              <StatusBar style="auto" />
            </AppInitializer>
          </ErrorBoundary>
        </JotaiProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  )
}
