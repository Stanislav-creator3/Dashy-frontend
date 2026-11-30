"use client";

import {
  PointerSensor,
  PointerActivationConstraints,
  AutoScroller,
} from "@dnd-kit/dom";
import { move } from "@dnd-kit/helpers";
import { DragDropProvider } from "@dnd-kit/react";
import { useParams } from "next/navigation";
import { DRAGGABLE_WRAPPER_SELECTOR } from "../../components/DraggableWrapper";
import { DRAGGABLE_KEY } from "../../hooks/useDragListeners";
import { useDraggableContext } from "../../model/draggableStore";
import { BoardProvider } from "../model/boardContext";
import { BoardSettings } from "./boardSettings";
import { ButtonNewColumn } from "./ButtonNewColumn";
import { ColumnItem } from "./ColumItem";
import { Column } from "./Column";
import { useRef, useState } from "react";
import { BoardCard, IBoardColumn } from "../model/board.types";
import { DatabaseColorId } from "@/entities/database/model/databaseColors";
import { useUpdateBoardCard } from "../hooks/useUpdataBoardCard";
import { useMoveBoardCard } from "../hooks/useMoveBoardCard";
import { useUpdataColumn } from "../hooks/useUpdataColumn";
import { AnimatePresence, motion } from "motion/react";
import { calculatePosition } from "@/shared/utils/calculatePosition";
import { TitleDatabase } from "@/widgets/titleDatabase";

export function BoardContent({
  title,
  databaseId,
  groupByFieldId,
  columnsBoard = [],
  itemsByColumnBoard = {},
  cardsById,
  canEdit,
  canMoveCards,
}: {
  title?: string;
  canEdit: boolean;
  canMoveCards: boolean;
  databaseId: string;
  groupByFieldId: string;
  columnsBoard: IBoardColumn[];
  itemsByColumnBoard: Record<string, string[]>;
  cardsById: Map<string, BoardCard>;
}) {
  const { id: projectId } = useParams<{ id: string }>();

  const setDraggable = useDraggableContext((state) => state.setDraggable);

  const { updateCard } = useUpdateBoardCard({
    projectId,
    databaseId,
  });
  const { mutate: moveCard, isPending: isMovingCard } = useMoveBoardCard(
    projectId,
    databaseId,
  );
  const canDragCards = canMoveCards && !isMovingCard;

  const { updataColumn } = useUpdataColumn({
    projectId,
    databaseId,
  });
  const [columnsItems, setColumnsItems] = useState(columnsBoard);
  const [itemsByColumn, setItemsByColumn] = useState(itemsByColumnBoard);
  const cardDrag = useRef<{
    initial: typeof itemsByColumn;
    current: typeof itemsByColumn;
  } | null>(null);

  const value = {
    columnsItems,
    itemsByColumn,
    setColumnsItems,
    setItemsByColumn,
    projectId,
    databaseId,
    groupByFieldId,
    cardsById,
    canEdit,
    canDragCards,
  };

  const otherColumnsProperty = (id: string) => {
    return columnsItems.filter((column) => column.id !== id);
  };

  const handleColorChange = ({
    id,
    color,
    type,
  }: {
    id: string;
    color: DatabaseColorId;
    type?: "column" | "card";
  }) => {
    if (type === "column") return;

    updateCard({ rowId: id, data: { props: { color } } });
  };

  const createColumn = ({ fieldId }: { fieldId: string }) => {
    const id = crypto.randomUUID();
    const defaultColor: DatabaseColorId = "gray";
    const config = {
      options: [
        ...columnsItems,
        {
          id,
          name: "Новая колонка",
          color: defaultColor,
          position: columnsBoard.length,
        },
      ],
    };

    setColumnsItems(config.options);
    setItemsByColumn((prev) => ({
      ...prev,
      [id]: [],
    }));
    updataColumn({
      fieldId,
      data: {
        config: config,
      },
    });
  };

  return (
    <BoardProvider value={value}>
      <div className="flex flex-col w-full">
        <div className="flex justify-between items-center w-full pb-1">
          <div
            className="font-bold text-lg w-full cursor-pointer"
            onMouseEnter={(event) => {
              const block = event.currentTarget.closest(`[${DRAGGABLE_KEY}]`);
              if (!(block instanceof HTMLElement)) return;
              const wrapper = block.closest(DRAGGABLE_WRAPPER_SELECTOR)!;
              const wrapperRect = wrapper.getBoundingClientRect();
              const titleRect = event.currentTarget.getBoundingClientRect();

              setDraggable({
                htmlElement: block,
                data: {
                  top: titleRect.top - wrapperRect.top - wrapper.scrollTop,
                  left: titleRect.left - wrapperRect.left - 23,
                  height: titleRect.height,
                },
              });
            }}
          >
            <TitleDatabase
              title={title ?? "Без названия"}
              databaseId={databaseId}
              projectId={projectId}
              canEdit={canEdit}
            />
          </div>
          {canEdit && (
            <div className="flex gap-2 justify-between ">
              <BoardSettings color={"yellow"} />
            </div>
          )}
        </div>
        <div className="w-[100cqw] ml-[calc(50%-50cqw)] overflow-x-auto">
          <DragDropProvider
            sensors={[
              PointerSensor.configure({
                activationConstraints(event, source) {
                  return [
                    new PointerActivationConstraints.Distance({ value: 5 }),
                  ];
                },
              }),
            ]}
            plugins={(defaults) => [
              ...defaults.filter((p) => p !== AutoScroller),
              AutoScroller.configure({
                acceleration: 12,
                threshold: { x: 0.2, y: 0.2 },
              }),
            ]}
            onDragStart={({ operation }) => {
              if (canDragCards && operation.source?.type === "item") {
                cardDrag.current = {
                  initial: itemsByColumn,
                  current: itemsByColumn,
                };
              }
            }}
            onDragOver={(event) => {
              const drag = cardDrag.current;
              if (
                !canDragCards ||
                !drag ||
                event.operation.source?.type !== "item"
              ) {
                return;
              }
              drag.current = move(drag.current, event);
              setItemsByColumn(drag.current);
            }}
            onDragEnd={(event) => {
              const { source, target } = event.operation;

              if (source?.type === "column") {
                if (!canEdit || !target || event.canceled) return;
                const moved = move(columnsItems, event);
                setColumnsItems(moved);

                updataColumn({
                  fieldId: groupByFieldId,
                  data: {
                    config: {
                      options: moved.map((column) => ({
                        id: column.id,
                        name: column.name,
                        color: column.color,
                        position: column.position,
                      })),
                    },
                  },
                });

                return;
              }

              const drag = cardDrag.current;
              cardDrag.current = null;
              if (!drag) return;
              if (!canDragCards || !source || !target || event.canceled) {
                setItemsByColumn(drag.initial);
                return;
              }

              const cardId = String(source.id);

              const columnId = Object.keys(drag.current).find((key) =>
                drag.current[key].includes(cardId),
              );

              if (!columnId) return;

              const cardsIds = drag.current[columnId];
              const index = cardsIds.indexOf(cardId);
              if (drag.initial[columnId]?.[index] === cardId) return;

              const previousPosition = cardsById.get(
                cardsIds[index - 1],
              )?.position;
              const nextPosition = cardsById.get(cardsIds[index + 1])?.position;

              moveCard(
                {
                  rowId: cardId,
                  optionId: columnId,
                  position: calculatePosition(previousPosition, nextPosition),
                },
                {
                  onError: () =>
                    setItemsByColumn((items) =>
                      items === drag.current ? drag.initial : items,
                    ),
                },
              );
            }}
          >
            <div className="flex p-1 gap-1 items-start w-max px-[calc(50cqw_-_372px)] ">
              <AnimatePresence initial={false}>
                {columnsItems.map((column, columnIndex) => (
                  <Column
                    projectId={projectId}
                    databaseId={databaseId}
                    key={column.id}
                    otherColumnsProperty={otherColumnsProperty(column.id)}
                    id={column.id}
                    groupByFieldId={groupByFieldId}
                    columnItems={itemsByColumn[column.id]
                      .map((cardId) => cardsById.get(cardId))
                      .filter((item) => item !== undefined)}
                    index={columnIndex}
                    color={column.color}
                    columnName={column.name}
                  >
                    <AnimatePresence initial={false}>
                      {(itemsByColumn[column.id] ?? []).map((cardId, index) => {
                        const card = cardsById.get(cardId);

                        if (!card) return null;
                        return (
                          <ColumnItem
                            key={card.id}
                            index={index}
                            id={card.id}
                            pageId={card.pageId}
                            column={column.id}
                            text={card.title}
                            color={card.color ?? column.color}
                            handleColorChange={handleColorChange}
                          />
                        );
                      })}
                    </AnimatePresence>
                  </Column>
                ))}
                {canEdit && (
                  <motion.div
                    key="new-column"
                    layout="position"
                    className="list-none"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  >
                    <ButtonNewColumn
                      createColumn={() =>
                        createColumn({ fieldId: groupByFieldId })
                      }
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </DragDropProvider>
        </div>
      </div>
    </BoardProvider>
  );
}
