"use client";
import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Button, Form, Modal } from "react-bootstrap";
import axios from "axios";
import { toast } from "../../_lib/adminToast";
import { adminApiWithAuth } from "../../_lib/adminApiAuth";
import {
  AdminTableDeleteIcon,
  AdminTableEditIcon,
} from "../common-model/admin-table-icons";
import { LoadingSpinner } from "@/app/_global_components/LoadingSpinner";
import CommonModal from "../common-model/common-model";
import DashboardHeader from "../common-model/dashboardHeader";
import DataTable from "../common-model/data-table";
import ProjectSelect from "../common-model/project-select";
import AdminSearchButton from "../common-model/admin-search-button";
import { useRouter } from "next/navigation";

const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

export default function ManageProjectWalkthrough({ list, projectList }) {
    const editor = useRef(null);
    const router = useRouter();
    const [walkthroughDesc, setWalkthroughDesc] = useState("");
    const [projectId, setProjectId] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [title, setTitle] = useState("");
    const [buttonName, setButtonName] = useState("");
    const [confirmBox, setConfirmBox] = useState(false);
    const [validated, setValidated] = useState(false);
    const [showLoading, setShowLoading] = useState(false);
    const [walkthroughId, setWalkthroughId] = useState(0);
    const [projectListOptions, setProjectListOptions] = useState([]);
    const [isDisabled, setIsDisabled] = useState(false);
    const [search, setSearch] = useState("");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    const walkthroughProjectIds = useMemo(
        () => new Set(list.map((item) => Number(item.projectId))),
        [list],
    );

    // Projects that have no walkthrough yet — always listed (on top) so they
    // can be added manually.
    const missingRows = useMemo(
        () =>
            (projectList ?? [])
                .filter((project) => !walkthroughProjectIds.has(Number(project.id)))
                .map((project) => ({
                    id: `no-walkthrough-${project.id}`,
                    projectId: project.id,
                    projectName: project.projectName,
                    walkthroughDesc: "No walkthrough added yet",
                    isMissing: true,
                })),
        [projectList, walkthroughProjectIds],
    );

    // Dropdown order: projects without a walkthrough first.
    const sortedProjectOptions = useMemo(() => {
        const all = projectList ?? [];
        return [
            ...all.filter((project) => !walkthroughProjectIds.has(Number(project.id))),
            ...all.filter((project) => walkthroughProjectIds.has(Number(project.id))),
        ];
    }, [projectList, walkthroughProjectIds]);

    const filteredList = useMemo(() => {
        const words = search.toLowerCase().split(/\s+/).filter(Boolean);
        const matches = (item, text) =>
            words.every((word) => text.toLowerCase().includes(word));
        const rows = [
            ...missingRows.filter((item) => matches(item, item.projectName ?? "")),
            ...list.filter((item) =>
                matches(item, `${item.projectName ?? ""} ${item.walkthroughDesc ?? ""}`),
            ),
        ];
        return rows.map((item, i) => ({ ...item, index: i + 1 }));
    }, [list, missingRows, search]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        if (!Number(projectId) || form.checkValidity() === false) {
            e.stopPropagation();
            setValidated(true);
            return;
        }

        const editorHtml =
            typeof editor.current?.value === "string" ? editor.current.value : "";
        const description = (editorHtml || walkthroughDesc || "").trim();
        if (!description.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim()) {
            toast.error("Walkthrough description is required.");
            return;
        }
        const data = {
            walkthroughDesc: description,
            projectId: Number(projectId),
            id: walkthroughId > 0 ? walkthroughId : 0,
        };

        try {
            setShowLoading(true);
            setButtonName("");
            const response = await axios.post(
                `${apiUrl}project-walkthrough/add-update`,
                data,
                {
                    ...adminApiWithAuth(),
                    headers: { "Content-Type": "application/json" },
                },
            );
            if (response.data.isSuccess === 1) {
                toast.success(response.data.message);
                setShowModal(false);
                router.refresh();
            } else {
                toast.error(response.data.message || "Failed to save walkthrough.");
            }
        } catch (error) {
            const status = error?.response?.status;
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Failed to save walkthrough.";
            if (status === 401 || status === 403) {
                toast.error(
                    "You do not have permission to update walkthrough. Ask Super Admin to grant Manage projects access.",
                );
            } else {
                toast.error(message);
            }
        } finally {
            setShowLoading(false);
            setButtonName(walkthroughId > 0 ? "Update" : "Add");
        }
    };

    const openAddModal = () => {
        setValidated(false);
        setShowModal(true);
        setTitle("Add Walkthrough");
        setButtonName("Add");
        setWalkthroughDesc("");
        setProjectId("");
        setWalkthroughId(0);
        setProjectListOptions(sortedProjectOptions);
        setIsDisabled(false);
    };

    const openAddModalForProject = (id) => {
        openAddModal();
        setProjectId(String(id));
    };

    // Picking a project that already has a walkthrough loads it for editing
    const handleProjectPick = (id) => {
        const existing = list.find((item) => Number(item.projectId) === Number(id));
        if (existing) {
            openEditPopUp(existing, { lockProject: false });
            return;
        }
        setProjectId(String(id));
        setWalkthroughId(0);
        setWalkthroughDesc("");
        setTitle("Add Walkthrough");
        setButtonName("Add");
    };

    const openConfirmationBox = (id) => {
        setConfirmBox(true);
        setWalkthroughId(id);
    };

    const openEditPopUp = async (item, { lockProject = true } = {}) => {
        setValidated(false);
        setShowModal(true);
        setTitle("Update Walkthrough");
        setButtonName("Update");
        setWalkthroughId(item.id);
        setProjectId(String(item.projectId));
        setProjectListOptions(sortedProjectOptions);
        setIsDisabled(lockProject);
        setWalkthroughDesc("");
        setShowLoading(true);

        try {
            const response = await axios.get(
                `${apiUrl}project-walkthrough/get/${item.id}`,
                adminApiWithAuth(),
            );
            setWalkthroughDesc(response.data?.walkthroughDesc || "");
        } catch (error) {
            if (error?.response?.status === 404) {
                try {
                    const fallbackResponse = await axios.get(
                        `${apiUrl}project-walkthrough/get`,
                        adminApiWithAuth(),
                    );
                    const fullItem = (fallbackResponse.data || []).find(
                        (walkthrough) => walkthrough.id === item.id
                    );
                    setWalkthroughDesc(fullItem?.walkthroughDesc || "");
                    return;
                } catch (fallbackError) {
                    const message =
                        fallbackError?.response?.data?.message ||
                        fallbackError?.message ||
                        "Failed to load walkthrough details.";
                    toast.error(message);
                    setShowModal(false);
                    return;
                }
            }
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Failed to load walkthrough details.";
            toast.error(message);
            setShowModal(false);
        } finally {
            setShowLoading(false);
        }
    };

    const columns = [
        { field: "index", headerName: "S.no", width: 100 },
        { field: "projectName", headerName: "Project Name", flex: 1 },
        {
            field: "walkthroughDesc",
            headerName: "Walkthrough Description",
            flex: 1,
            renderCell: (params) =>
                params.row.isMissing ? (
                    <span className="text-muted fst-italic">{params.value}</span>
                ) : (
                    params.value
                ),
        },
        {
            field: "action",
            headerName: "Action",
            width: 120,
            renderCell: (params) => params.row.isMissing ? (
                <Button
                    size="sm"
                    variant="success"
                    onClick={() => openAddModalForProject(params.row.projectId)}
                >
                    + Add
                </Button>
            ) : (
                <div className="d-flex align-items-center gap-2">
                    <span
                        className="d-inline-flex"
                        style={{ cursor: "pointer" }}
                        onClick={() => openConfirmationBox(params.row.id)}
                        role="presentation"
                    >
                        <AdminTableDeleteIcon />
                    </span>
                    <span
                        className="d-inline-flex"
                        style={{ cursor: "pointer" }}
                        onClick={() => openEditPopUp(params.row)}
                        role="presentation"
                    >
                        <AdminTableEditIcon />
                    </span>
                </div>
            ),
        },
    ];

    return (
        <div className="container-fluid">
            <DashboardHeader
                buttonName={'+ Add Walkthrough'}
                functionName={openAddModal}
                heading={'Manage Project Walkthrough'}
                extraActions={
                    <AdminSearchButton
                        onSearch={setSearch}
                        placeholder="Search walkthroughs…"
                    />
                }
            />
            <div>
                <DataTable columns={columns} list={filteredList} showQuickFilter={false} />
            </div>
            <Modal show={showModal} onHide={() => setShowModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>{title}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form noValidate validated={validated} onSubmit={handleSubmit}>
                        <Form.Group controlId="selectProject">
                            <Form.Label>Select Project</Form.Label>
                            <ProjectSelect
                                options={projectListOptions}
                                value={projectId}
                                onChange={handleProjectPick}
                                disabled={isDisabled}
                                invalid={validated && !Number(projectId)}
                                hint={(item) =>
                                    walkthroughProjectIds.has(Number(item.id))
                                        ? "Has walkthrough"
                                        : "No walkthrough"
                                }
                            />
                            {validated && !Number(projectId) && (
                                <div className="text-danger mt-1">
                                    Project is required !
                                </div>
                            )}
                        </Form.Group>
                        <Form.Group className="mb-3 mt-4" controlId="formCityName">
                            <Form.Label>Walkthrough description</Form.Label>
                            {showLoading && walkthroughId > 0 && !walkthroughDesc ? (
                                <div className="py-4 text-center text-muted">Loading walkthrough...</div>
                            ) : (
                                <JoditEditor
                                    ref={editor}
                                    value={walkthroughDesc}
                                    onChange={(newcontent) => setWalkthroughDesc(newcontent)}
                                />
                            )}
                        </Form.Group>
                        <Button className="btn btn-success" type="submit" disabled={showLoading}>
                            {buttonName} <LoadingSpinner show={showLoading} />
                        </Button>
                    </Form>
                </Modal.Body>
            </Modal>
            <CommonModal confirmBox={confirmBox} setConfirmBox={setConfirmBox} api={`${process.env.NEXT_PUBLIC_API_URL}project-walkthrough/delete/${walkthroughId}`} />
        </div>
    );
}
