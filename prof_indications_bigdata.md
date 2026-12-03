Here are few things to update in this group announcement.

First of all, thanks for your patience, here is what to expect about the final exam.

- The exam has 40 questions, single choice and multiple choice, and is closed book.
- The exam covers everything we discussed in class and the lecture README files in the class repository: https://github.com/adaltas/ece-bigdata-2026-fall. Please focus on the concepts we came back to several times during the course. You should understand them well enough to apply them to a concrete scenario, not only recite their definitions.
- The labs are also covered, especially those with a Git Commit section: uv/S3, dbt, PySpark silver, Polaris, Trino gold and star schema, and Hop. You should know what each lab achieves, the role of each tool in the pipeline, and what the basic commands and functions used in the lab do.
- You will not write any code, but few questions show short code snippets that you need to read and reason about: what the code does, when it runs, what it returns. Focus on why we do something rather than on how to do it.
- Kubernetes is not covered.
- The "Questions", "Exercises", and "Advanced" sections of the labs are not covered either. They are for your own practice.

Several of you sent questions about the final exam, so here are some additional details.

- For module "02.containerization-and-kubernetes", you should be familiar with the general notions of cloud native and microservices, and with why and when we use containers. However, the Kubernetes objects and the module’s three labs (kubectl and minikube, ConfigMaps and Secrets, Jobs and CronJobs) are not part of the exam.
- In module "03.object-storage", the Kubernetes storage notions are out of scope as well: PV, PVC, StorageClass, Rook and ObjectBucketClaim. Instead, please focus on block, file and object storage and which workload fits which type, on the properties and limits of object storage for analytics, and on replication vs. erasure coding.
- All the labs build the same thing: a dataset of users and orders that moves through the layers of the medallion architecture, each time with a different tool. For each lab, make sure you can answer three questions: what is the input, what does the tool do, and what is the output?
- You will not write any code, and nothing needs to be memorized line by line. Shell commands (`kubectl`, `helm`, `curl`, Linux commands) are not part of the exam, except the `aws` commands. However, you should be able to read short snippets and explain what they do, for the following tools introduced in class and in the labs:
  - S3 object storage (e.g. `aws s3`)
  - SQL
  - dbt
  - Spark and PySpark
  - Iceberg SQL
  - Hop (pipelines, workflows and the main transforms)
- As mentioned in the previous email, the exam focuses on understanding the concepts and applying them to practical use cases. No practice test will be provided prior to the exam.