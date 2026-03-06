declare module 'react-drag-and-drop' {
  import * as React from 'react'

  export interface DraggableProps {
    type: string
    data: string
    disabled?: boolean
    children: React.ReactNode
  }

  export class Draggable extends React.Component<DraggableProps> {}

  export interface DroppableProps {
    types: string[]
    onDrop: (data: any) => void
    children: React.ReactNode
  }

  export class Droppable extends React.Component<DroppableProps> {}
}