import { TabGroup, TabList, Tab, TabPanels, TabPanel } from '@headlessui/react'
import { cn } from '@/lib/utils'

interface TabItem {
  label: string
  content: React.ReactNode
}

interface TabsProps {
  tabs: TabItem[]
  className?: string
}

export function Tabs({ tabs, className }: TabsProps) {
  return (
    <TabGroup className={className}>
      <TabList className="flex border-b border-gray-200 mb-6">
        {tabs.map(({ label }) => (
          <Tab
            key={label}
            className={cn(
              'px-5 py-2.5 text-sm font-medium -mb-px border-b-2 transition-colors focus:outline-none',
              'text-gray-500 border-transparent hover:text-ca-indigo hover:border-gray-300',
              'data-[selected]:text-ca-orange data-[selected]:border-ca-orange',
            )}
          >
            {label}
          </Tab>
        ))}
      </TabList>
      <TabPanels>
        {tabs.map(({ label, content }) => (
          <TabPanel key={label} className="focus:outline-none">
            {content}
          </TabPanel>
        ))}
      </TabPanels>
    </TabGroup>
  )
}

export { TabGroup, TabList, Tab, TabPanels, TabPanel }
