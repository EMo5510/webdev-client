"use client";

import { useParams } from "next/navigation";
import Module from "./Module";
import Lesson from "./Lesson";
import ModulesControls from "./ModulesControls";
import {
  useModulesStore,
  type CourseModule,
} from "../../../store/modulesStore";
import * as client from "../../client";
import { useEffect } from "react";
import { useAccountContext } from "../../../account/AccountContext";
import { canEditCourse } from "../../../account/roles";

export default function Modules() {
  const { cid } = useParams();
  const courseId = String(cid);
  const allModules = useModulesStore((state) => state.modules);
  const setModules = useModulesStore((state) => state.setModules);
  const addModule = useModulesStore((state) => state.addModule);
  const deleteModule = useModulesStore((state) => state.deleteModule);
  const updateModule = useModulesStore((state) => state.updateModule);
  const modules = allModules.filter((module) => module.course === courseId);
  const { currentUser } = useAccountContext();
  const canEdit = canEditCourse(currentUser?.role);
  useEffect(() => {
    client.findModulesForCourse(courseId).then((data) => setModules(data));
  }, [courseId, setModules]);
  const onAddModule = async (moduleName: string) => {
    const created = await client.createModuleForCourse(courseId, {
      name: moduleName,
    });
    addModule(created);
  };
  const onRemoveModule = async (moduleId: string) => {
    await client.deleteModule(moduleId);
    deleteModule(moduleId);
  };
  const onUpdateModule = async (module: CourseModule) => {
    const saved = await client.updateModule(module);
    updateModule(saved);
  };
  useEffect(() => {
    client
      .findModulesForCourse(courseId)
      .then((data) => setModules(data))
      .catch(() => {});
  }, [courseId, setModules]);
  return (
    <div>
      <ModulesControls canEdit={canEdit} onAddModule={onAddModule} />
      <ul id="wd-modules" className="m-0 list-none p-0">
        {modules.map((module) => (
          <Module
            key={module._id}
            moduleId={module._id}
            canEdit={canEdit}
            onDelete={() => onRemoveModule(module._id)}
            title={
              canEdit && module.editing ? (
                <input
                  className="w-1/2 rounded border border-neutral-300 px-2 py-1 text-base"
                  defaultValue={module.name}
                  onChange={(e) =>
                    updateModule({ ...module, name: e.target.value })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      onUpdateModule({ ...module, editing: false });
                    }
                  }}
                />
              ) : (
                module.name
              )
            }
          >
            {module.lessons?.map((lesson) => (
              <Lesson key={lesson._id} title={lesson.name} />
            ))}
          </Module>
        ))}
      </ul>
    </div>
  );
}
