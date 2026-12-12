import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Accordion, AccordionItem, AccordionContent, AccordionTrigger } from '@/components/ui/accordion'

const meta = {
  component: Accordion,
} satisfies Meta<typeof Accordion>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Accordion {...args}>
      <AccordionItem value='item-1'>
        <AccordionTrigger>Item 1</AccordionTrigger>
        <AccordionContent>
          Content for item 1
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value='item-2'>
        <AccordionTrigger>Item 2</AccordionTrigger>
        <AccordionContent>
          Content for item 2
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
}
